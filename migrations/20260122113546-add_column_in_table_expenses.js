'use strict';

const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    return queryInterface.addColumn('expenses', 'user_id', {
      type: DataTypes.INTEGER,
      allowNull: true
    });
  },

  async down (queryInterface, Sequelize) {
    return queryInterface.removeColumn('expenses', 'user_id');
  }
};
