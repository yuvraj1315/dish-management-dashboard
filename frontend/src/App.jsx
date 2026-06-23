// src/App.jsx
//
// This is the main (and only) page of our dashboard.
// It is responsible for:
//   1. Fetching the list of dishes from the backend when the page loads.
//   2. Displaying each dish using the DishCard component.
//   3. Handling the "toggle publish status" action and refreshing the UI.
//
// We use plain useState/useEffect here — no Redux, no Context API needed,
// since this is the only component that needs this data.

import { useEffect, useState } from "react";
import DishCard from "./components/DishCard";
import { fetchDishes, toggleDishStatus } from "./services/api";
import socket from "./services/socket";

function App() {
  // Holds the array of dishes shown on screen.
  const [dishes, setDishes] = useState([]);

  // Tracks whether we're still loading the initial data (for a loading message).
  const [isLoading, setIsLoading] = useState(true);

  // Tracks any error message to show to the user, if something goes wrong.
  const [errorMessage, setErrorMessage] = useState("");

  // Fetches dishes from the backend and stores them in state.
  const loadDishes = async () => {
    try {
      setErrorMessage("");
      const data = await fetchDishes();
      setDishes(data);
    } catch (error) {
      console.error("Failed to fetch dishes:", error);
      setErrorMessage("Could not load dishes. Is the backend server running?");
    } finally {
      setIsLoading(false);
    }
  };

  // Run loadDishes() once, when the component first mounts.
  useEffect(() => {
    loadDishes();
  }, []);

  // Listen for real-time updates from the backend.
  // Whenever ANY client toggles a dish, the backend broadcasts a
  // "dish:updated" event with the updated dish — including back to the
  // client that made the change. We update just that one dish in our
  // local state, so the UI reflects the change instantly without
  // needing to re-fetch the entire list.
  useEffect(() => {
    const handleDishUpdated = (updatedDish) => {
      setDishes((previousDishes) =>
        previousDishes.map((dish) =>
          dish._id === updatedDish._id ? updatedDish : dish
        )
      );
    };

    socket.on("dish:updated", handleDishUpdated);

    // Cleanup: remove the listener when the component unmounts,
    // so we don't end up with duplicate listeners if this ever re-runs.
    return () => {
      socket.off("dish:updated", handleDishUpdated);
    };
  }, []);

  // Called when a DishCard's button is clicked.
  // Just sends the toggle request — we do NOT need to manually refresh
  // the dish list here. The backend will broadcast a "dish:updated"
  // socket event once the change is saved, and our socket listener
  // above takes care of updating the UI automatically.
  const handleToggle = async (dishMongoId) => {
    try {
      await toggleDishStatus(dishMongoId);
    } catch (error) {
      console.error("Failed to toggle dish status:", error);
      setErrorMessage("Could not update dish. Please try again.");
    }
  };

  // Derived value (not state) — count of currently published dishes,
  // used in the header stat. Recalculated automatically whenever
  // `dishes` changes, so no separate useState/useEffect needed.
  const publishedCount = dishes.filter((dish) => dish.isPublished).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              Dish Management Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Manage your menu's published dishes in real time
            </p>
          </div>

          {/* Live stats — hidden on very small screens to avoid crowding */}
          {!isLoading && !errorMessage && dishes.length > 0 && (
            <div className="hidden sm:flex items-center gap-3 shrink-0">
              <div className="text-center px-4 py-2 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-lg font-bold text-gray-900">{dishes.length}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
              <div className="text-center px-4 py-2 rounded-xl bg-green-50 border border-green-100">
                <p className="text-lg font-bold text-green-700">{publishedCount}</p>
                <p className="text-xs text-green-600">Published</p>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Loading state */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-gray-300 border-t-gray-800 animate-spin" />
            <p className="text-gray-500 text-sm">Loading dishes...</p>
          </div>
        )}

        {/* Error state */}
        {!isLoading && errorMessage && (
          <div className="flex flex-col items-center justify-center py-24 gap-2 text-center">
            <p className="text-red-600 font-semibold">{errorMessage}</p>
            <p className="text-gray-400 text-sm">
              Check that the backend server is running, then refresh the page.
            </p>
          </div>
        )}

        {/* Empty state — no dishes in the database yet */}
        {!isLoading && !errorMessage && dishes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-2 text-center">
            <p className="text-gray-700 font-semibold">No dishes found</p>
            <p className="text-gray-400 text-sm">
              Try running the seed script on the backend to add sample dishes.
            </p>
          </div>
        )}

        {/* Dish grid */}
        {!isLoading && !errorMessage && dishes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {dishes.map((dish) => (
              <DishCard key={dish._id} dish={dish} onToggle={handleToggle} />
            ))}
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-gray-400 py-8">
        Built with React, Express, MongoDB & Socket.IO
      </footer>
    </div>
  );
}

export default App;