const {DataTypes} = require('sequelize');
const sequelize = require("../config/database");

const User = sequelize.define('User', {
     
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    username: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    password_hash: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    google_id: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
    },

    auth_provider: {
      type: DataTypes.ENUM("password", "google"),
      defaultValue: "password",
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    mobile_number: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },

    token_version: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    created_at: {
      type:DataTypes.DATE,
      allowNull: true
    },
    updated_at:{
      type:DataTypes.DATE,
      allowNull: true
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
    {
    // tableName: "users",
    timestamps: false,
    charset: "utf8mb4",
    collate: "utf8mb4_general_ci",
  }
);

module.exports= User;