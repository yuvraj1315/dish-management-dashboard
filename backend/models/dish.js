// models/Dish.js
// This file defines the "shape" of a Dish document stored in MongoDB.
// Mongoose uses this schema to validate and structure the data.

const mongoose = require("mongoose");

const dishSchema = new mongoose.Schema(
  {
    // A human-readable unique ID for the dish (separate from MongoDB's internal _id).
    // Example: 1, 2, 3 ... assigned automatically when a dish is created.
    dishId: {
      type: Number,
      required: true,
      unique: true,
    },

    // The name of the dish, e.g. "Paneer Butter Masala"
    dishName: {
      type: String,
      required: [true, "Dish name is required"],
      trim: true, // removes extra spaces at the start/end
    },

    // URL pointing to an image of the dish
    imageUrl: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },

    // Whether the dish is published (visible to customers) or not.
    // Defaults to false when a new dish is created.
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields to every document.
    timestamps: true,
  }
);

// Compile the schema into a model and export it.
// "Dish" here becomes the "dishes" collection in MongoDB (Mongoose pluralizes it).
module.exports = mongoose.model("Dish", dishSchema);
