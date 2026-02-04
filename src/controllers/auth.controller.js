const authService = require("../services/auth.service");
const axios = require("axios");
const { google } = require("googleapis");
const { signAccess, signRefresh, verifyRefresh } = require("../utils/Jwt");

//const User = require("../entities/User");
//const {OAuth2Client} = require("google-auth-library");
const jwt = require("jsonwebtoken");
const cookieOpts = {
  httpOnly: true,
  secure: true,        // MUST be boolean
  sameSite: "none",
  path: "/",
};

//const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
exports.registerHandler = async (req, res) => {
  try {
    const { email, password, name, username, mobile_number } = req.body;
   // console.log("req.body", req.body)
    const user = await authService.register(
      email,
      password,
      name,
      username,
      mobile_number
    );

    const tokens = authService.createTokens(user);

    res.cookie("rt", tokens.refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 3600 * 1000,
    });

    res.status(201).json({
      success: true,
      user: { id: user.id, email: user.email, name: user.name },
      accessToken: tokens.accessToken,
    });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

exports.loginHandler = async (req, res) => {
  try {
    //console.log("Origin header:", req.headers.origin);
    //console.log("Expected origin:", process.env.CLIENT_URL);
   // //console.log("req.body", req.body)
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();
    const user = await authService.authenticate(normalizedEmail, password);
    const tokens = authService.createTokens(user);
    //console.log("Tokens:", tokens);
    res.cookie("rt", tokens.refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 3600 * 1000,
    });

    res.status(200).json({
      success: true,
      user: { id: user.id, email: user.email, name: user.name },
      accessToken: tokens.accessToken,
    });
  } catch (e) {
    res.status(401).json({ message: e.message });
  }
};

// exports.refreshHandler = async (req, res) => {
 

//   const token = req.cookies?.rt;
//   if (!token) return res.status(401).json({ message: "No refresh token" });

//   try {
//     const payload = authService.verifyRefreshToken(token);
//     const user = await User.findByPk(payload.sub);

//     if (!user || user.token_version !== payload.tv) {
//       return res.status(401).json({ message: "Invalid token" });
//     }

//     const tokens = authService.createTokens(user);

//     res.cookie("rt", tokens.refreshToken, {
//       ...cookieOpts,
//       maxAge: 7 * 24 * 3600 * 1000,
//     });

//     res.json({
//       accessToken: tokens.accessToken,
//       user: { id: user.id, email: user.email, name: user.name },
//     });
//   } catch {
//     res.status(401).json({ message: "Invalid token" });
//   }
// };

exports.refreshHandler = async (req, res) => {
  const token = req.cookies?.rt;

  if (!token) {
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    const payload = authService.verifyRefreshToken(token);
    console.log("payload",payload)
    // check user exists
    const user = await authService.getUserById(payload.sub);
    console.log("user",user)
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    console.log("user.token_version",user.token_version)
    console.log("payload.tv",payload.tv)
    // optional: token version check
    if (user.token_version !== payload.tv) {
      return res.status(401).json({success:false, message: "Invalid token" });
    }

    // create new tokens
    const tokens = authService.createTokens(user);

    // set new refresh token cookie
    res.cookie("rt", tokens.refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 3600 * 1000,
    });

    // return new access token
    res.status(200).json({
      success: true,
      accessToken: tokens.accessToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (e) {
    return res.status(401).json({ message: "Invalid token" });
  }
};


exports.logoutHandler = async (req, res) => {
  const token = req.cookies?.rt;

  if (token) {
    try {
      const payload = authService.verifyRefreshToken(token);
      await authService.incrementTokenVersion(payload.sub);
    } catch { }
  }
  res.cookie("rt", "", {
  ...cookieOpts,
  maxAge: 0,
});

  // res.clearCookie("rt", cookieOpts);
  res.status(200).json({ success: true,message:"User lougout successfully" });
};

// exports.googleLoginHandler=async(req, res)=> {
//   try {
//     const { idToken } = req.body;

//     if (!idToken) {
//       return res.status(400).json({ message: "Google ID token is required" });
//     }

//     // 1. Verify Google ID token
//     const ticket = await googleClient.verifyIdToken({
//       idToken,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });

//     const payload = ticket.getPayload();

//     if (!payload || !payload.sub || !payload.email) {
//       return res.status(401).json({ message: "Invalid Google token" });
//     }
//     // 2. Login OR Register
//     const user = await authService.googleLogin(
//       payload.sub,   // google_id
//       payload.email,
//       payload.name
//     );

//     // 3. Create JWT tokens
//     const tokens = authService.createTokens(user);

//     res.cookie("rt", tokens.refreshToken, {
//       ...cookieOpts,
//       maxAge: 7 * 24 * 60 * 60 * 1000,
//     });

//     res.json({
//       user: {
//         id: user.id,
//         email: user.email,
//         name: user.name,
//         auth_provider: user.auth_provider,
//       },
//       accessToken: tokens.accessToken,
//     });
//   }
//   catch (e) {
//     console.error(err);
//     res
//       .status(401)
//       .json({ message: err.message || "Google authentication failed" });

//   }
// }



exports.googleLoginHandler = async (req, res) => {
  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ message: "Google access token is required" });
    }

    // 1. Get user info from Google
    const googleRes = await axios.get(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    const { sub, email, name } = googleRes.data;

    if (!sub || !email) {
      return res.status(401).json({ message: "Invalid Google token" });
    }

    // 2. Login or Register user
    const user = await authService.googleLogin(
      sub,
      email,
      name
    );

    // 3. Create tokens
    const tokens = authService.createTokens(user);

    res.cookie("rt", tokens.refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        auth_provider: user.auth_provider,
      },
      accessToken: tokens.accessToken,
    });
  } catch (err) {
    console.error(err);
    res.status(401).json({
      message: err.response?.data?.error || err.message || "Google authentication failed",
    });
  }
};


// exports.googleLoginHandler = async (req, res) => {
//   try {
//     const { code } = req.body;
//     if (!code) return res.status(400).json({ message: "Google code is required" });

//     const oauth2Client = new google.auth.OAuth2(
//       process.env.GOOGLE_CLIENT_ID,
//       process.env.GOOGLE_CLIENT_SECRET,
//       "postmessage"  // for frontend exchange
//     );

//     // Exchange code for tokens
//     const { tokens } = await oauth2Client.getToken(code);

//     // Get user info
//     oauth2Client.setCredentials(tokens);
//     const oauth2 = google.oauth2({ auth: oauth2Client, version: "v2" });
//     const { data } = await oauth2.userinfo.get();

//     const user = await authService.googleLogin(
//       data.id,
//       data.email,
//       data.name
//     );

//     const jwtTokens = authService.createTokens(user);

//     res.cookie("rt", jwtTokens.refreshToken, { maxAge: 7*24*60*60*1000, httpOnly: true });

//     res.json({ user, accessToken: jwtTokens.accessToken });
//   } catch (err) {
//     console.error(err);
//     res.status(401).json({ message: err.message || "Google login failed" });
//   }
// };

exports.statusHandler = async (req, res) => {
   //console.log("Cookies:", req.cookies);
    const refreshToken = req.cookies.rt

  if (!refreshToken) {
    //console.log("No refresh token found");
    return res.json({ isAuthenticated: false })
  }
  try {
      const decoded = verifyRefresh(
      refreshToken,
    //  process.env.REFRESH_TOKEN_SECRET
    )
    //console.log("Decoded token:", decoded);
    return res.json({
      isAuthenticated: true,
     // permissions: decoded.permissions || []
    })
  }
  catch (err) {
    return res.json({ isAuthenticated: false })
  }
}