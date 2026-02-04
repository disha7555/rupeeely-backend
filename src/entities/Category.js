const { DataTypes } = require('sequelize');
const sequelize = require("../config/database");
const Expense = require('./Expense');
const Category = sequelize.define('categories', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.STRING, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: true },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
    user_id:{type:DataTypes.FLOAT ,allowNull:true},
    budget:{type:DataTypes.FLOAT ,allowNull:true}
    
},
{
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true,
    deletedAt: 'deleted_at'
  }
);

//Category.hasMany(Expense,{foreignKey:'category_id',as:'expenses'});

module.exports = Category;