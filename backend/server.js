// server.js
// This is the entry point of our backend. It sets up:
// 1. Express (for handling HTTP/REST requests)
// 2. Socket.IO (for real-time updates)
// 3. MongoDB connection
// Run this file with: npm run dev (or npm start)

const express = require("express");
const http = require("http");
const cors = require("cors");
const dotenv = require("dotenv");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const dishRoutes = require("./routes/dishRoutes");

// Load variables from .env into process.env
dotenv.config();

// Connect to MongoDB before anything else
connectDB();

// Create the Express app
const app = express();

// Create a plain HTTP server and attach Express to it.
// We need this raw http server (instead of app.listen directly)
// because Socket.IO needs to attach itself to the same server.
const httpServer = http.createServer(app);

// Set up Socket.IO on top of the HTTP server.
// `cors` here allows our frontend (running on a different port) to connect.
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
  },
});

// --- Middleware ---

// Allow our frontend to make REST API calls to this backend (different port = different origin)
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));

// Allow Express to understand JSON request bodies (req.body)
app.use(express.json());

// Make the Socket.IO instance available inside every controller via req.io
// This is how dishController.js is able to call req.io.emit(...)
app.use((req, res, next) => {
  req.io = io;
  next();
});

// --- Routes ---

// Simple health check route, useful to confirm the server is alive
app.get("/", (req, res) => {
  res.send("Dish Management API is running ✅");
});

// All dish-related routes live under /api/dishes
app.use("/api/dishes", dishRoutes);

// --- Socket.IO connection logging ---
// This just logs when a client connects/disconnects — helpful for debugging during the demo.
io.on("connection", (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// --- Start the server ---
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
