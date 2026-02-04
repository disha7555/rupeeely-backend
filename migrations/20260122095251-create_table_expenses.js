'use strict';

const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   queryInterface.createTable('expenses',{
    id:{type:DataTypes.INTEGER,autoIncrement:true,primaryKey:true},
    amount:{type:DataTypes.FLOAT,allowNull:false},
    description:{type:DataTypes.STRING,allowNull:false},
    expense_date:{type:DataTypes.DATE,allowNull:false},
    created_at:{type:DataTypes.DATE,allowNull:false},
    updated_at:{type:DataTypes.DATE,allowNull:true},
    deleted_at:{type:DataTypes.DATE,allowNull:true}
   })
  },

  async down (queryInterface, Sequelize) {
   queryInterface.dropTable('expenses')
  }
};
