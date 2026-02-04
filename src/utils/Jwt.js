const jwt = require("jsonwebtoken");

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || "15m";
const REFRESH_TOKEN_TTL = process.env.REFRESH_TOKEN_TTL || "7d";

// Sign access token
function signAccess(payload) {
  return jwt.sign(payload, JWT_ACCESS_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL,
  });
}

// Sign refresh token
function signRefresh(payload) {
  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_TTL,
  });
}

// Verify access token
function verifyAccess(token) {
  const decoded = jwt.verify(token, JWT_ACCESS_SECRET);

  return decoded;
}

// Verify refresh token
function verifyRefresh(token) {
  const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
  //console.log("decoded",decoded)
  // if (
  //   typeof decoded !== "object" ||
  //   typeof decoded.sub !== "number" ||
  //   typeof decoded.tv !== "number"
  // ) {
  //   throw new Error("Invalid token payload");
  // }

  return decoded;
}

module.exports = {
  signAccess,
  signRefresh,
  verifyAccess,
  verifyRefresh,
};
