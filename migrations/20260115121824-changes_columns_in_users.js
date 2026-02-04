'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.changeColumn('Users', 'username', {
      type: Sequelize.STRING,
      allowNull: true,   // allow null
    });

    await queryInterface.changeColumn('Users', 'mobile_number', {
      type: Sequelize.STRING,
      allowNull: true,   // allow null
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn('Users', 'username', {
      type: Sequelize.STRING,
      allowNull: false,  // revert back
    });

    await queryInterface.changeColumn('Users', 'mobile_number', {
      type: Sequelize.STRING,
      allowNull: false,  // revert back
    });
  }
};
