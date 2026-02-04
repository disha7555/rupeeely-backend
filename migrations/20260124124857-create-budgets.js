'use strict';
const {DataTypes} = require('sequelize');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('budgets', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        // onUpdate: 'CASCADE',
        // onDelete: 'CASCADE',
      },

      category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'categories',
          key: 'id',
        },
        // onUpdate: 'CASCADE',
        // onDelete: 'CASCADE',
      },

      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },

      month: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '1-12',
      },

      year: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'YYYY',
      },

      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        //defaultValue: DataTypes.fn('NOW'),
      },

      updated_at: {
        allowNull: true,
        type: DataTypes.DATE,
        //defaultValue: Sequelize.fn('NOW'),
      },
       deleted_at:{type:DataTypes.DATE,allowNull:true}
    });

    // Prevent duplicate budgets for same category + month + year + user
    // await queryInterface.addConstraint('budgets', {
    //   fields: ['user_id', 'category_id', 'month', 'year'],
    //   type: 'unique',
    //   name: 'unique_budget_per_category_per_month',
    // });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('budgets');
  },
};
