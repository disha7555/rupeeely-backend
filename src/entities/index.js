const Category = require('./Category');
const Expense = require('./Expense');
const Budget = require('./Budget');

Category.hasMany(Expense, {
  foreignKey: 'category_id',
  as: 'expenses'
});

Expense.belongsTo(Category, {
  foreignKey: 'category_id',
  as: 'category'
});


  Category.hasMany(Budget, {
  foreignKey: "category_id",
  as: "budgets",
});

Budget.belongsTo(Category, { foreignKey: "category_id", as: "category" });


Budget.hasMany(Expense, {
  foreignKey: "category_id", // same category_id
  sourceKey: "category_id",
  as: "expenses",
});

Expense.belongsTo(Budget, {
  foreignKey: "category_id",
  targetKey: "category_id",
  as: "budget",
});

module.exports = {
  Category,
  Expense,
  Budget
};
