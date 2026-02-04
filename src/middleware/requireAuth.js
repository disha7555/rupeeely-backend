// // const { verifyAccess } = require("../utils/Jwt");

// // function requireAuth(req, res, next) {
// //   const header = req.headers.authorization;

// //   if (!header || !header.startsWith("Bearer ")) {
// //     return res.status(401).json({ message: "Missing token" });
// //   }

// //   const token = header.split(" ")[1];

// //   try {
// //     const payload = verifyAccess(token);
// //     req.user = { id: payload.sub }; // attach user info to request
// //     next();
// //   } catch (err) {
// //     return res.status(401).json({ message: "Invalid token" });
// //   }
// // }

// // module.exports = { requireAuth };

// const { verifyRefresh } = require("../utils/Jwt");

// function requireAuth(req, res, next) {
//   let token;

//   // 1️⃣ try header first
//   const header = req.headers.authorization;
//   if (header && header.startsWith("Bearer ")) {
//     token = header.split(" ")[1];
//   }

//   // 2️⃣ fallback to cookie
//   if (!token) {
//     token = req.cookies?.rt; // use your cookie name
//   }

//   if (!token) {
//     return res.status(401).json({ message: "Missing token" });
//   }

//   try {
//     const payload = verifyRefresh(token);
//     req.user = { id: payload.sub };
//     next();
//   } catch (err) {
//     return res.status(401).json({ message: "Invalid token" });
//   }
// }

// module.exports = { requireAuth };

const { verifyAccess } = require("../utils/Jwt");

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  //console.log("header",header)
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing token" });
  }

  const token = header.split(" ")[1];

  try {
    const payload = verifyAccess(token);
    //console.log("payload",payload)
    req.user = { id: payload.sub };
    next();
  } catch (err) {
    //console.log(err.message);
    return res.status(401).json({ message: "Invalid token" });
  }
}

module.exports = { requireAuth };

