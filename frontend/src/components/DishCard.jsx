// src/components/DishCard.jsx
//
// Displays one dish: image, name, publish-status badge, and a toggle button.
// Pure presentational component — receives data + a callback via props.

function DishCard({ dish, onToggle }) {
  const { dishName, imageUrl, isPublished } = dish;

  return (
    <div
      className="group bg-white rounded-2xl shadow-sm border border-gray-100
                 overflow-hidden flex flex-col
                 transition-all duration-300
                 hover:shadow-xl hover:-translate-y-1 hover:border-gray-200"
    >
      {/* Image wrapper — fixed aspect ratio so the grid stays neat
          even if images have different dimensions */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={dishName}
          className="w-full h-full object-cover
                     transition-transform duration-500
                     group-hover:scale-105"
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/400x300?text=No+Image";
          }}
        />

        {/* Badge floats on top of the image, top-right corner */}
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5
                      px-3 py-1 rounded-full text-xs font-semibold shadow-sm
                      ring-1 ring-inset
                      ${
                        isPublished
                          ? "bg-green-100 text-green-700 ring-green-200"
                          : "bg-red-100 text-red-700 ring-red-200"
                      }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isPublished ? "bg-green-600" : "bg-red-600"
            }`}
          />
          {isPublished ? "Published" : "Unpublished"}
        </span>
      </div>

      {/* Card body */}
      <div className="p-5 flex flex-col gap-4 flex-1">
        <h2 className="text-lg font-semibold text-gray-900 leading-snug line-clamp-2">
          {dishName}
        </h2>

        {/* Toggle button — pushed to the bottom of the card */}
        <button
          onClick={() => onToggle(dish._id)}
          className={`mt-auto w-full py-2.5 rounded-xl text-sm font-semibold
                      text-white shadow-sm transition-all duration-200
                      active:scale-[0.98]
                      ${
                        isPublished
                          ? "bg-red-500 hover:bg-red-600 hover:shadow-red-200"
                          : "bg-green-600 hover:bg-green-700 hover:shadow-green-200"
                      }`}
        >
          {isPublished ? "Unpublish" : "Publish"}
        </button>
      </div>
    </div>
  );
}

export default DishCard;