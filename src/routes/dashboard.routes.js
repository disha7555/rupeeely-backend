const express = require('express');
const router = express.Router();
const {dashboardSummary}=require('../controllers/dashboard.controller')
const {requireAuth}= require("../middleware/requireAuth");

router.get("/", requireAuth, dashboardSummary);
module.exports = router;