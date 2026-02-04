const express = require("express");
const router = express.Router();

const categoryRoutes = require("./category.routes");
const expenseRoutes = require("./expense.routes");
const budgetRoutes = require("./budget.routes");
const dashboardRoutes = require("./dashboard.routes");

router.use("/categories", categoryRoutes);
router.use("/expenses", expenseRoutes);
router.use("/budgets", budgetRoutes);
router.use("/dashboard", dashboardRoutes);

module.exports = router;