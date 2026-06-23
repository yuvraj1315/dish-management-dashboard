// seed/seed.js
//
// This script reads dish data from a JSON file and inserts it into MongoDB.
// It is meant to be run manually, ONCE (or whenever you want to add the sample
// dishes again), NOT as part of the normal server startup.
//
// It checks each dish's `dishId` before inserting, so running this script
// multiple times will NOT create duplicate dishes.

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

const connectDB = require("../config/db");
const Dish = require("../models/Dish");

// Load environment variables (MONGO_URI etc.) from backend/.env
dotenv.config();

// Build an absolute path to our JSON data file.
// __dirname = the folder this file is in (backend/seed),
// so we go up one level (..) and into /data/dishes.json
const dataFilePath = path.join(__dirname, "..", "data", "dishes.json");

// Reads the JSON file from disk and parses it into a JS array.
const loadDishesFromFile = () => {
  const rawData = fs.readFileSync(dataFilePath, "utf-8");
  return JSON.parse(rawData);
};

// The main function that does all the work.
const seedDishes = async () => {
  try {
    // Step 1: Connect to MongoDB (reuses the same connectDB used by server.js)
    await connectDB();

    // Step 2: Read dish data from the JSON file
    const dishesFromFile = loadDishesFromFile();
    console.log(`📄 Found ${dishesFromFile.length} dish(es) in dishes.json`);

    let insertedCount = 0;
    let skippedCount = 0;

    // Step 3: Loop through each dish and insert it ONLY if it doesn't already exist.
    // We check for an existing dish using `dishId`, since that's our unique identifier.
    for (const dish of dishesFromFile) {
      const existingDish = await Dish.findOne({ dishId: dish.dishId });

      if (existingDish) {
        // Already in the database — skip it to avoid duplicates.
        console.log(`⏭️  Skipped (already exists): dishId ${dish.dishId} - ${dish.dishName}`);
        skippedCount++;
        continue;
      }

      // Not found in the database — safe to insert.
      await Dish.create(dish);
      console.log(`✅ Inserted: dishId ${dish.dishId} - ${dish.dishName}`);
      insertedCount++;
    }

    // Step 4: Print a small summary so it's clear what happened.
    console.log("\n--- Seeding Summary ---");
    console.log(`Inserted: ${insertedCount}`);
    console.log(`Skipped (duplicates): ${skippedCount}`);
    console.log("------------------------\n");
  } catch (error) {
    console.error("❌ Error while seeding dishes:", error.message);
  } finally {
    // Step 5: Always close the database connection when the script is done,
    // otherwise the terminal command will hang and never exit on its own.
    await mongoose.connection.close();
    console.log("🔌 MongoDB connection closed");
  }
};

// Run the function
seedDishes();
