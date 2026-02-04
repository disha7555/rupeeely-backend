'use strict';

const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   queryInterface.createTable('categories',{
    id:{type:DataTypes.INTEGER,autoIncrement:true,primaryKey:true},
    name:{type:DataTypes.STRING,allowNull:false},
    description:{type:DataTypes.STRING,allowNull:true},
    created_at:{type:DataTypes.DATE,allowNull:false},
    updated_at:{type:DataTypes.DATE,allowNull:true},
    deleted_at:{type:DataTypes.DATE,allowNull:true}
   })
  },

  async down (queryInterface, Sequelize) {
    queryInterface.dropTable('categories')
  }
};
