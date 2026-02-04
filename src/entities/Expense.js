const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');
const Category = require('./Category');
const Expense = sequelize.define('expenses', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    description: { type: DataTypes.STRING, allowNull: true },
    expense_date: { type: DataTypes.DATE, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: true },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    }
},
    {
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        paranoid: true,
        deletedAt: 'deleted_at'
    }
);

// Expense.belongsTo(Category,
//     {
//         foreignKey: "category_id",
//         as: "category"
//     }

// );

module.exports = Expense;