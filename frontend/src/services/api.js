// src/services/api.js
//
// This file is the ONLY place in the frontend that knows the backend's URL.
// Every component that needs data talks to these functions instead of
// calling axios directly — that way, if the backend URL ever changes,
// we only need to update it here.

import axios from "axios";

// Base URL of our Express backend.
// In a real project this could come from an environment variable,
// but for a simple assignment, hardcoding it here is fine.
const API_BASE_URL = "http://localhost:5000/api";

// Fetch the full list of dishes from the backend.
// Returns the array of dishes (or throws an error if the request fails).
export const fetchDishes = async () => {
  const response = await axios.get(`${API_BASE_URL}/dishes`);
  // Our backend wraps data like: { success: true, count: n, data: [...] }
  // so we return just the `data` array, which is what components actually need.
  return response.data.data;
};

// Toggle a single dish's isPublished status.
// `dishMongoId` is the MongoDB _id of the dish (not the custom dishId field).
export const toggleDishStatus = async (dishMongoId) => {
  const response = await axios.patch(`${API_BASE_URL}/dishes/${dishMongoId}/toggle`);
  // Backend responds with: { success: true, data: updatedDish }
  return response.data.data;
};
