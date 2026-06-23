// controllers/dishController.js
// This file contains the actual logic for handling dish-related requests.
// Routes just point to these functions — they don't contain logic themselves.

const Dish = require("../models/Dish");

// @desc    Get all dishes
// @route   GET /api/dishes
const getAllDishes = async (req, res) => {
  try {
    // find({}) with no filters returns every dish in the collection.
    // sort({ dishId: 1 }) keeps results in a predictable order (ascending by dishId).
    const dishes = await Dish.find({}).sort({ dishId: 1 });

    res.status(200).json({
      success: true,
      count: dishes.length,
      data: dishes,
    });
  } catch (error) {
    console.error("Error fetching dishes:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while fetching dishes",
    });
  }
};

// @desc    Toggle a dish's isPublished status (true -> false, or false -> true)
// @route   PATCH /api/dishes/:id/toggle
const toggleDishPublish = async (req, res) => {
  try {
    const { id } = req.params; // this is the MongoDB _id of the dish

    // First, find the dish so we know its current isPublished value.
    const dish = await Dish.findById(id);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: "Dish not found",
      });
    }

    // Flip the boolean value (true becomes false, false becomes true).
    dish.isPublished = !dish.isPublished;

    // Save the updated dish back to MongoDB.
    const updatedDish = await dish.save();

    // Send the updated dish back to whoever made this request.
    res.status(200).json({
      success: true,
      data: updatedDish,
    });

    // Notify ALL connected clients (including other tabs/users) that a dish
    // was updated, so their dashboards can refresh in real time.
    // `req.io` is the Socket.IO instance we attach to every request in server.js.
    req.io.emit("dish:updated", updatedDish);
  } catch (error) {
    console.error("Error toggling dish publish status:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while updating dish",
    });
  }
};

module.exports = {
  getAllDishes,
  toggleDishPublish,
};