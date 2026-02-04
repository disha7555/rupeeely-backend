// src/routes/auth.routes.ts
const express = require("express");
const {
  registerHandler,
  loginHandler,
  refreshHandler,
  logoutHandler,
  googleLoginHandler,
  statusHandler,
} = require("../controllers/auth.controller");

const { requireAuth } = require("../middleware/requireAuth");
const router = express.Router();
router.post("/register", registerHandler);

router.post("/google/login", googleLoginHandler);
//router.post("/google/callback",googleLogin);
router.post("/login", loginHandler);
router.post("/refresh", refreshHandler);
router.post("/logout", logoutHandler);
router.get("/status",statusHandler)
module.exports = router;
