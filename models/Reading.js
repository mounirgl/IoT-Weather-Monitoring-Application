
const mongoose = require("mongoose");

// Define Reading Schema
const readingSchema = new mongoose.Schema({

    temperature: {
        type: Number,
        required: true
    },

    humidity: {
        type: Number,
        required: true
    },

    timestamp: {
        type: Date,
        required: true
    }

});

// Create Reading Model
const Reading = mongoose.model(
    "Reading",
    readingSchema
);

// Export Model
module.exports = Reading;
