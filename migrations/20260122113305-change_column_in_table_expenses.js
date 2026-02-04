'use strict';

const { DataTypes } = require('sequelize');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     queryInterface.changeColumn('expenses','description',{
   type:DataTypes.STRING,allowNull:true
   })
  },
  async down (queryInterface, Sequelize) {
   queryInterface.changeColumn('expenses','description',{
   type:DataTypes.STRING,allowNull:false
   })
  }
};
