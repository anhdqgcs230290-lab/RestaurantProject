const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    menuItemId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: [true, 'Please provide menu item name'],
        trim: true,
        unique: true
    },
    description: {
        type: String,
        trim: true
    },
    price: {
        type: Number,
        required: [true, 'Please provide price'],
        min: 0
    },
    category: {
        type: String,
        required: [true, 'Please provide category'],
        enum: ['appetizer', 'main-course', 'dessert', 'beverage', 'salad', 'soup'],
        lowercase: true
    },
    image: {
        type: String,
        default: ''
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    ingredients: [{
        type: String,
        trim: true
    }],
    spicyLevel: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    preparationTime: {
        type: Number,
        default: 15
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('MenuItem', menuItemSchema);