import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShoppingCart, Star, Loader2, Heart, Truck, RotateCcw } from "lucide-react";
import { apiClient, Product } from "../../services/api";
import { useCart } from "../../contexts/CartContext";
import ProductReviews from "../../components/ProductReviews";

const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!id) throw new Error("No product id provided");
        const res = await apiClient.getProduct(id);
        setProduct(res as Product);
      } catch (err: any) {
        console.error("Failed to load product:", err);
        setError(err.message || "Failed to fetch product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  //---------------------------------------------------------
  const fetchProduct = async () => {
  setLoading(true);
  setError(null);
  try {
    if (!id) throw new Error("No product id provided");
    const res = await apiClient.getProduct(id);
    setProduct(res as Product);
  } catch (err: any) {
    console.error("Failed to load product:", err);
    setError(err.message || "Failed to fetch product");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchProduct();
}, [id]);

  //---------------------------------------------------------

  const handleAddToCart = () => {
    if (product) {
      addToCart(product);
      // Add subtle animation feedback
      const button = document.getElementById("add-to-cart-btn");
      button?.classList.add("scale-95");
      setTimeout(() => button?.classList.remove("scale-95"), 150);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[400px] space-y-4">
        <div className="relative">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <div className="absolute inset-0 border-4 border-blue-100 rounded-full animate-ping"></div>
        </div>
        <p className="text-gray-600 text-lg font-medium">Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center  py-16 px-4">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">😔</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-6">{error ?? "The product you're looking for doesn't exist."}</p>
          <button
            onClick={() => window.history.back()}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // --- Discount calculation ---
  const hasDiscount = product.discountPercentage && product.discountPercentage > 0;
  const discountedPrice = hasDiscount
    ? product.price - (product.price * product.discountPercentage) / 100
    : product.price;
  const savings = hasDiscount ? product.price - discountedPrice : 0;

  // Stock status
  const isLowStock = product.stock > 0 && product.stock <= 10;
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="max-w-7xl mx-auto  px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-8">
        <span>Home</span>
        <span>›</span>
        <span>Products</span>
        <span>›</span>
        <span className="text-gray-900 font-medium">
          {product.category || "General"}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="bg-white rounded-2xl shadow-lg p-10 border border-gray-100">
            <div className="aspect-square overflow-hidden rounded-xl flex items-center justify-center bg-gray-50">
              <img
                src={
                  product.images?.[selectedImage]?.url ||
                  "/placeholder-product.jpg"
                }
                alt={product.name}
                className="w-full h-full object-contain transition-transform duration-300 hover:scale-105"
              />
            </div>
          </div>

          {/* Thumbnail Images */}
          {product.images && product.images.length > 1 && (
            <div className="flex space-x-3 overflow-x-auto pb-2">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg border-2 overflow-hidden transition-all ${
                    selectedImage === index
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <img
                    src={image.url}
                    alt={`${product.name} view ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3 leading-tight">
              {product.name}
            </h1>

            {/* Rating and Reviews */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-full">
                <div className="flex items-center">
                  <Star className="h-5 w-5 text-yellow-400 fill-current" />
                  <span className="ml-1 font-semibold text-gray-900">
                    {product.averageRating?.toFixed(1) ?? "0.0"}
                  </span>
                </div>
                <span className="text-gray-500 text-sm">
                  ({product.reviewCount ?? 0} reviews)
                </span>
              </div>

              {/* Stock Status */}
              <div
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isOutOfStock
                    ? "bg-red-100 text-red-800"
                    : isLowStock
                    ? "bg-orange-100 text-orange-800"
                    : "bg-green-100 text-green-800"
                }`}
              >
                {isOutOfStock
                  ? "Out of Stock"
                  : isLowStock
                  ? "Low Stock"
                  : "In Stock"}
              </div>
            </div>
          </div>

          {/* Price Section */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-200">
            <div className="flex items-baseline space-x-3 mb-2">
              {hasDiscount ? (
                <>
                  <span className="text-4xl font-bold text-gray-900">
                    Rs. {discountedPrice.toLocaleString()}
                  </span>
                  <span className="text-xl text-gray-500 line-through">
                    Rs. {product.price.toLocaleString()}
                  </span>
                </>
              ) : (
                <span className="text-4xl font-bold text-gray-900">
                  Rs. {product.price.toLocaleString()}
                </span>
              )}
            </div>

            {hasDiscount && (
              <div className="flex items-center space-x-3">
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  {product.discountPercentage}% OFF
                </span>
                <span className="text-green-600 font-semibold">
                  You save Rs. {savings.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Description
            </h3>
            <p className="text-gray-700 leading-relaxed">
              {product.description ||
                "No description available for this product."}
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3 text-gray-600">
              <Truck className="h-5 w-5 text-blue-500" />
              <span className="text-sm">Free Shipping</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-600">
              <RotateCcw className="h-5 w-5 text-orange-500" />
              <span className="text-sm">30-Day Returns</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
            <button
              id="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`flex items-center justify-center px-8 py-4 rounded-xl font-semibold transition-all ${
                !isOutOfStock
                  ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <ShoppingCart className="h-5 w-5 mr-3" />
              {!isOutOfStock
                ? hasDiscount
                  ? `Add to Cart • Rs. ${discountedPrice.toLocaleString()}`
                  : `Add to Cart • Rs. ${product.price.toLocaleString()}`
                : "Out of Stock"}
            </button>

            <button
              onClick={() => setIsWishlisted(!isWishlisted)}
              className={`flex items-center justify-center px-6 py-4 rounded-xl border-2 font-medium transition-all ${
                isWishlisted
                  ? "border-red-500 text-red-500 bg-red-50"
                  : "border-gray-300 text-gray-700 hover:border-gray-400"
              }`}
            >
              <Heart
                className={`h-5 w-5 mr-2 ${isWishlisted ? "fill-current" : ""}`}
              />
              Wishlist
            </button>
          </div>

          {/* Additional Info */}
          <div className="border-t border-gray-200 pt-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-semibold text-gray-600">Category:</span>
                <span className="ml-2 text-gray-900">
                  {product.category || "General"}
                </span>
              </div>

              <div>
                <span className="font-semibold text-gray-600">
                  Available Stock:
                </span>
                <span className="ml-2 text-gray-900">
                  {product.stock || 0} units
                </span>
                <ProductReviews productId={product._id} onReviewChange={fetchProduct} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;