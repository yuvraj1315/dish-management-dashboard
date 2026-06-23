// routes/dishRoutes.js
// This file defines the URL paths for dish-related actions
// and connects each path to its controller function.

const express = require("express");
const router = express.Router();

const { getAllDishes, toggleDishPublish } = require("../controllers/dishController");

// GET /api/dishes -> returns all dishes
router.get("/", getAllDishes);

// PATCH /api/dishes/:id/toggle -> flips isPublished for one dish
router.patch("/:id/toggle", toggleDishPublish);

module.exports = router;
