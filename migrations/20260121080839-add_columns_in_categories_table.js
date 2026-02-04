'use strict';

const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   queryInterface.addColumn('categories',
    'budget',{type:DataTypes.FLOAT ,allownull:true},
   )

   queryInterface.addColumn('categories',
    'user_id',{type:DataTypes.FLOAT ,allownull:true}
   )
  },

  async down (queryInterface, Sequelize) {
     queryInterface.removeColumn('categories','budget');
     queryInterface.removeColumn('categories','user_id')
  }
};
