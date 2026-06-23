// config/db.js
// This file is responsible for ONE thing only: connecting to MongoDB.
// We keep it separate from server.js so the connection logic is easy to find.

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // mongoose.connect() returns a promise, so we await it.
    // The connection string (MONGO_URI) comes from our .env file.
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    // If the connection fails, log the error and stop the server.
    // There's no point running an API that can't reach its database.
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1); // 1 = exit with failure
  }
};

module.exports = connectDB;
