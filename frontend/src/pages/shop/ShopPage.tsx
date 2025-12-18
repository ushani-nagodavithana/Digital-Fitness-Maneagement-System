import React, { useState, useEffect } from "react";
import { Search, ShoppingCart, Star, Grid, List, Loader2, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../contexts/CartContext";
import { apiClient, Product } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

const ShopPage: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("createdAt");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { addToCart } = useCart();

  // Loyalty offers banner state
  const [attendanceCount, setAttendanceCount] = useState<number>(0);
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(0);
  const [offers, setOffers] = useState<Array<{ _id: string; title: string; description: string; requiredPoints: number; discount: number }>>([]);
  const eligibleOffers = offers.filter(o => loyaltyPoints >= o.requiredPoints);

  const categories = [
    { id: "all", name: "All Products" },
    { id: "protein", name: "Protein" },
    { id: "supplements", name: "Supplements" },
    { id: "equipment", name: "Equipment" },
    { id: "accessories", name: "Accessories" },
    { id: "nutrition", name: "Nutrition" },
    { id: "fitness", name: "Fitness" },
  ];

  const fetchProducts = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let sortField = sortBy;
      let sortOrder: "asc" | "desc" | undefined;
      if (sortBy === "createdAt") sortOrder = "desc";
      else if (sortBy === "price") sortOrder = "asc";
      else if (sortBy === "-price") {
        sortField = "price";
        sortOrder = "desc";
      } else if (sortBy === "name") sortOrder = "asc";
      else if (sortBy === "-name") {
        sortField = "name";
        sortOrder = "desc";
      } else if (sortBy === "averageRating") sortOrder = "desc";

      const params: any = {
        page: currentPage,
        limit: 12,
        sortBy: sortField,
        ...(sortOrder ? { sortOrder } : {}),
      };

      if (selectedCategory !== "all") params.category = selectedCategory;
      if (searchTerm.trim()) params.q = searchTerm.trim();

      const response = await apiClient.searchProducts(params);

      const items =
        (response as any)?.items ??
        (response as any)?.data?.items ??
        (response as any)?.data ??
        [];
      const pages =
        (response as any)?.totalPages ??
        (response as any)?.pagination?.pages ??
        1;

      setProducts(items);
      setTotalPages(pages);
    } catch (err: any) {
      setError(err.message || "Failed to fetch products");
      setProducts([]);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortBy, currentPage, searchTerm]);

  // Fetch attendance-based points for logged in user and available offers
  useEffect(() => {
    const fetchPointsAndOffers = async () => {
      try {
        // Compute points from last 30 days attendance
        let visits = 0;
        const days = 30;
        for (let i = 0; i < days; i++) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const formattedDate = date.toISOString().split("T")[0];
          const res = await fetch(`http://localhost:5000/api/attendance/records/${formattedDate}`);
          const data = await res.json();
          const userId = user?.firstName?.toLowerCase();
          visits += Array.isArray(data)
            ? data.filter((r: any) => r.memberId?.toLowerCase() === userId).length
            : 0;
        }
        setAttendanceCount(visits);
        setLoyaltyPoints(visits * 10);

        // Fetch loyalty offers
        const offersRes = await fetch("http://localhost:5000/api/offers");
        const offersData = await offersRes.json();
        if (Array.isArray(offersData)) setOffers(offersData);
      } catch (e) {
        // Best-effort banner; fail silently
        console.error("Failed to fetch loyalty info", e);
      }
    };
    if (user) fetchPointsAndOffers();
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchProducts();
  };

  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">
            Shop Products
          </h1>
          <p className="text-gray-300">
            Premium supplements, equipment, and accessories for your fitness
            journey.
          </p>
        </div>

        {/* Eligible Loyalty Offers Banner */}
        {user && eligibleOffers.length > 0 && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-500 text-white border border-yellow-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Award className="h-6 w-6" />
                <div>
                  <div className="font-semibold">You have {loyaltyPoints} points</div>
                  <div className="text-sm opacity-90">Attendance: {attendanceCount} visits × 10</div>
                </div>
              </div>
              <div className="text-sm font-semibold">Eligible Offers</div>
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {eligibleOffers.map(o => (
                <div key={o._id} className="bg-white/15 backdrop-blur rounded-lg px-3 py-2 flex items-center justify-between">
                  <span className="text-sm font-medium">{o.title}</span>
                  <span className="text-xs bg-white text-yellow-700 rounded px-2 py-0.5 font-semibold">{o.discount}% OFF</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-gray-800 rounded-xl shadow-md p-6 mb-8 border border-gray-700">
          <form
            onSubmit={handleSearch}
            className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0"
          >
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-gray-400"
              />
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-gray-400"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-gray-400"
              >
                <option value="createdAt">Newest First</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="averageRating">Highest Rated</option>
                <option value="name">Name A-Z</option>
                <option value="-name">Name Z-A</option>
              </select>
              <div className="flex border border-gray-300 rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-2 ${
                    viewMode === "grid"
                      ? "bg-red-600 text-white"
                      : "text-gray-300"
                  }`}
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-2 ${
                    viewMode === "list"
                      ? "bg-red-600 text-white"
                      : "text-gray-300"
                  }`}
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-red-600" />
            <span className="ml-2 text-gray-300">Loading products...</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-12">
            <div className="text-red-500 text-lg mb-2">
              Error loading products
            </div>
            <p className="text-gray-500 mb-4">{error}</p>
            <button
              onClick={fetchProducts}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Products */}
        {!isLoading && (
          <>
            <div
              className={`grid gap-6 mb-12 ${
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "grid-cols-1"
              }`}
            >
              {products.map((product) => {
                const hasDiscount =
                  product.discountPercentage && product.discountPercentage > 0;
                const discountedPrice = hasDiscount
                  ? product.price -
                    (product.price * product.discountPercentage) / 100
                  : product.price;
                const savings = hasDiscount
                  ? product.price - discountedPrice
                  : 0;

                return (
                  <div
                    key={product._id}
                    className={`bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 border border-gray-700 ${
                      viewMode === "list" ? "flex" : ""
                    }`}
                  >
                    {/* Image */}
                    <div
                      className={`${
                        viewMode === "list" ? "w-48 flex-shrink-0" : ""
                      }`}
                    >
                      <div className="relative">
                        <img
                          src={
                            product.images?.[0]?.url ||
                            "/placeholder-product.jpg"
                          }
                          alt={product.name}
                          className={`w-full object-cover ${
                            viewMode === "list" ? "h-48" : "h-48"
                          }`}
                        />
                        {hasDiscount && (
                          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
                            🔥 {product.discountPercentage}% OFF
                          </div>
                        )}
                        {product.stock <= 0 && (
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                            <span className="text-white font-semibold">
                              Out of Stock
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Details */}
                    <div
                      className={`p-6 ${viewMode === "list" ? "flex-1" : ""}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-white">
                          {product.name}
                        </h3>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-300">
                            {product.averageRating?.toFixed(1) ?? "0.0"}
                          </span>
                        </div>
                      </div>

                      <p className="text-gray-300 text-sm mb-3">
                        {product.shortDescription}
                      </p>

                      {/* Price Display */}
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          {hasDiscount ? (
                            <>
                              <div className="text-xl font-bold text-red-600">
                                Rs. {discountedPrice.toLocaleString()}
                              </div>
                              <div className="text-sm text-gray-500 line-through">
                                Rs. {product.price.toLocaleString()}
                              </div>
                              <div className="text-xs text-green-600 font-medium">
                                You save Rs. {savings.toLocaleString()}
                              </div>
                            </>
                          ) : (
                            <div className="text-xl font-bold text-white">
                              Rs. {product.price.toLocaleString()}
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">
                          {product.reviewCount} reviews
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex space-x-2">
                        <Link
                          to={`/product/${product._id}`}
                          className="flex-1 bg-gray-700 text-gray-300 py-2 px-4 rounded-lg text-center font-medium hover:bg-gray-600 transition-colors"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => addToCart(product)}
                          disabled={product.stock <= 0}
                          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center ${
                            product.stock > 0
                              ? "bg-red-600 text-white hover:bg-red-700"
                              : "bg-gray-300 text-gray-500 cursor-not-allowed"
                          }`}
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700"
                >
                  Previous
                </button>
                <div className="flex space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-2 rounded-lg ${
                          currentPage === page
                            ? "bg-red-600 text-white"
                            : "border border-gray-600 hover:bg-gray-700"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700"
                >
                  Next
                </button>
              </div>
            )}

            {products.length === 0 && !isLoading && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-lg mb-2">
                  No products found
                </div>
                <p className="text-gray-500">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ShopPage;
