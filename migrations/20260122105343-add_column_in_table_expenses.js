'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   queryInterface.addColumn('expenses','category_id',{
    type:Sequelize.INTEGER,
    allowNull:false
   })
  },

  async down (queryInterface, Sequelize) {
   queryInterface.removeColumn('expenses','category_id')
  }
};
