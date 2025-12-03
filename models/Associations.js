// models/index.js (or wherever you define associations)
const Users = require('./Users');
const Pets = require('./Pets');
const PetImages = require('./PetImages');

// User 1:N Pets
Users.hasMany(Pets, {
    foreignKey: 'posted_by',
    sourceKey: 'id',
    as: 'Pets'
});

Pets.belongsTo(Users, {
    foreignKey: 'posted_by',
    targetKey: 'id',
    as: 'User'
});

// Pet 1:N PetImages
Pets.hasMany(PetImages, {
    foreignKey: 'pet_id',   // column in pet_images table
    sourceKey: 'id',
    as: 'PetImages'
});

PetImages.belongsTo(Pets, {
    foreignKey: 'pet_id',
    targetKey: 'id',
    as: 'Pet'
});

module.exports = {
    Users,
    Pets,
    PetImages
};