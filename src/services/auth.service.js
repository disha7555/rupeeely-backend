const User = require("../entities/User");
const { hashPassword, verifyPassword } = require("../utils/Password");
const { signAccess, signRefresh, verifyRefresh } = require("../utils/Jwt");

// Registration
async function register(email, password, name, username, mobile_number) {
  const normalizedEmail = email.toLowerCase();
  //console.log("Normalized Email:", normalizedEmail);
  const exists = await User.findOne({ where: { email: normalizedEmail } });
  //console.log("Existing User:", exists);
  if (exists) {
    if (exists.auth_provider === "google") {
      throw new Error("This email is registered via Google. Please use Google login");
    } else {
      throw new Error("Email already used");
    }
  }
 
  return User.create({
    email: normalizedEmail,
    password_hash: await hashPassword(password),
    name,
    username,
    mobile_number,
    auth_provider: "password",
  });
}

// Authentication
async function authenticate(email, password) {
  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error("Invalid credentials");

    if (user.auth_provider === "google") {
    throw new Error("This account uses Google login. Please login with Google");
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) throw new Error("Invalid credentials");

  return user;
}

async function googleLogin(googleId, email, name) {
  // 1. Check if user exists with google_id
  const normalizedEmail = email.toLowerCase();
  let user = await User.findOne({
    where: { google_id: googleId },
  });

  if (user) return user;

  // 2. Check if email already exists (password account)
  user = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (user) {
    throw new Error("This email is already registered. Please log in with your password");
  }

  // 3. Create new Google user
  const newUser = await User.create({
     email: normalizedEmail,
    name,
    google_id: googleId,
    auth_provider: "google",
    password_hash: null,
  });

  return newUser;
}
// Tokens
function createTokens(user) {
  const payload = { sub: user.id, tv: user.token_version };
  return {
    accessToken: signAccess(payload),
    refreshToken: signRefresh(payload),
  };
}

// Increment token version (logout)
async function incrementTokenVersion(userId) {
  await User.increment("token_version", { where: { id: userId } });
}

async function getUserById(userId) {
  if (!userId) return null;

  const user = await User.findOne({
    where: { id: userId },
    attributes: [
      "id",
      "email",
      "name",
      "token_version"
    ]
  });

  return user;
}
function verifyRefreshToken(token) {
  return verifyRefresh(token);
}

module.exports = {
  register,
  authenticate,
  createTokens,
  incrementTokenVersion,
  verifyRefreshToken,
  googleLogin,
  getUserById
};
