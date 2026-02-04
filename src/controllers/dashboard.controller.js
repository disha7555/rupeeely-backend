const { Op, Sequelize } = require("sequelize");
const Expense = require("../entities/Expense");
const Budget = require("../entities/Budget");
const Category = require("../entities/Category");

exports.dashboardSummary = async (req, res) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { month, year } = req.query;
    if (!month || !year) {
      return res.status(400).json({
        message: "month and year are required",
      });
    }

    /* ---------------- TOTAL BUDGET ---------------- */
    const totalBudget = await Budget.findOne({
      where: {
        user_id,
        month,
        year,
        deleted_at: null,
      },
      attributes: [
        [Sequelize.fn("SUM", Sequelize.col("amount")), "total_budget"],
      ],
      raw: true,
    });

    /* ---------------- TOTAL SPENT ---------------- */
    const totalSpent = await Expense.findOne({
      where: {
        user_id,
        deleted_at: null,
        [Op.and]: [
          Sequelize.where(
            Sequelize.fn("MONTH", Sequelize.col("expense_date")),
            month
          ),
          Sequelize.where(
            Sequelize.fn("YEAR", Sequelize.col("expense_date")),
            year
          ),
        ],
      },
      attributes: [
        [Sequelize.fn("SUM", Sequelize.col("amount")), "total_spent"],
      ],
      raw: true,
    });

    /* ---------------- RECENT EXPENSES ---------------- */
    // const recentExpenses = await Expense.findAll({
    //   where: { user_id, deleted_at: null },
    //   order: [["created_at", "DESC"]],
    //   limit: 5,
    //   include: {
    //     model: Category,
    //     as: "category",
    //     attributes: ["name"],
    //   },
    // });

    const recentExpenses = await Expense.findAll({
  where: {
    user_id,
    deleted_at: null,
    [Op.and]: [
      Sequelize.where(
        Sequelize.fn("MONTH", Sequelize.col("expense_date")),
        month
      ),
      Sequelize.where(
        Sequelize.fn("YEAR", Sequelize.col("expense_date")),
        year
      ),
    ],
  },
  order: [["expense_date", "DESC"]],
  limit: 5,
  include: {
    model: Category,
    as: "category",
    attributes: ["name"],
  },
});


    /* ---------------- TOP CATEGORIES ---------------- */
    const topCategories = await Expense.findAll({
      where: {
        user_id,
        deleted_at: null,
        [Op.and]: [
          Sequelize.where(
            Sequelize.fn("MONTH", Sequelize.col("expense_date")),
            month
          ),
          Sequelize.where(
            Sequelize.fn("YEAR", Sequelize.col("expense_date")),
            year
          ),
        ],
      },
      attributes: [
        "category_id",
        [Sequelize.fn("SUM", Sequelize.col("amount")), "spent"],
      ],
      group: ["category_id", "category.id"],
      order: [[Sequelize.fn("SUM", Sequelize.col("amount")), "DESC"]],
      limit: 5,
      include: {
        model: Category,
        as: "category",
        attributes: ["name"],
      },
    });

    const budgetAmount = Number(totalBudget?.total_budget || 0);
    const spentAmount = Number(totalSpent?.total_spent || 0);
    // overall existence (no month filter)
    const overallExpenseCount = await Expense.count({
      where: { user_id, deleted_at: null },
    });

    const overallCategoryCount = await Category.count({
      where: { user_id, deleted_at: null },
    });

    return res.status(200).json({
      success: true,
      data: {
        totalBudget: budgetAmount,
        totalSpent: spentAmount,
        remaining: budgetAmount - spentAmount,
        recentExpenses,
        topCategories,
        hasBudget: budgetAmount > 0,
        hasExpenses: spentAmount > 0,

        hasAnyExpense: overallExpenseCount > 0, // lifetime
        hasAnyCategory: overallCategoryCount > 0
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
