const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const db = require('../config/db.config');
const Pets = db.define('Pets', {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    type: {
        type: DataTypes.ENUM,
        values: ['DOG', 'CAT'],
        allowNull: true
    },
    category: {
        type: DataTypes.ENUM,
        values: ['PREOWNED', 'NEW'],
        allowNull: true
    },
    breed: {
        type: DataTypes.STRING,
        allowNull: true
    },
    age_years: {
        type: DataTypes.STRING,
        allowNull: true
    },
    age_months: {
        type: DataTypes.STRING,
        allowNull: true
    },
    description: {
        type: DataTypes.STRING,
        allowNull: true
    },
    posted_by: {
        type: DataTypes.STRING,
        allowNull: true
    },
    slug: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    price: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    address_1: {
        type: DataTypes.STRING,
        allowNull: true
    },
    address_2: {
        type: DataTypes.STRING,
        allowNull: true
    },
    city: {
        type: DataTypes.STRING,
        allowNull: true
    },
    state: {
        type: DataTypes.STRING,
        allowNull: true
    },
    zipcode: {
        type: DataTypes.STRING,
        allowNull: true
    },
}, {
    tableName: 'pets',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});



module.exports = Pets;