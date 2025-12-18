import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, AlertTriangle } from "lucide-react";
import { useCart } from "../../contexts/CartContext";

// Add this interface if not already in your CartContext
interface CartItem {
  id: string;
  name: string;
  price: number;
  finalPrice: number;
  image: string;
  category: string;
  quantity: number;
  stock: number; // Add stock information
}

const CartPage: React.FC = () => {
  const { items, removeFromCart, updateQuantity, getTotalPrice, clearCart } =
    useCart();
  const [showStockWarning, setShowStockWarning] = useState<string | null>(null);

  const deliveryFee = items.length > 0 ? (getTotalPrice() > 5000 ? 0 : 500) : 0;
  const total = getTotalPrice() + deliveryFee;

  // Enhanced update quantity function with stock validation
  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    const item = items.find(item => item.id === itemId);
    
    if (!item) return;

    if (newQuantity > item.stock) {
      setShowStockWarning(itemId);
      // Optional: Auto-hide warning after 3 seconds
      setTimeout(() => setShowStockWarning(null), 3000);
      return;
    }

    if (newQuantity === 0) {
      removeFromCart(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
    
    // Clear warning if quantity is within stock limit
    if (showStockWarning === itemId) {
      setShowStockWarning(null);
    }
  };

  // Check if any item is at stock limit
  const isAtStockLimit = (item: CartItem) => {
    return item.quantity >= item.stock;
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white rounded-xl shadow-md p-12">
            <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Your Cart is Empty
            </h2>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added anything to your cart yet. Start
              shopping!
            </p>
            <Link
              to="/myorders"
              className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              My Order History
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Shopping Cart
          </h1>
          <p className="text-gray-600">
            Review your items and proceed to checkout
          </p>
        </div>

        {/* Global Stock Warning Banner */}
        {items.some(item => item.quantity > item.stock) && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-red-700 text-sm">
                Some items in your cart exceed available stock. Please update quantities to proceed.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Cart Items ({items.length})
                  </h2>
                  {items.length > 0 && (
                    <button
                      onClick={clearCart}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Clear Cart
                    </button>
                  )}
                </div>
              </div>

              <div className="divide-y divide-gray-200">
                {items.map((item) => (
                  <div key={item.id} className="p-6">
                    {/* Stock Warning for Individual Item */}
                    {showStockWarning === item.id && (
                      <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <div className="flex items-center">
                          <AlertTriangle className="h-4 w-4 text-yellow-600 mr-2" />
                          <p className="text-yellow-700 text-sm">
                            Only {item.stock} items available in stock
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center space-x-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />

                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-500 capitalize">
                          {item.category}
                        </p>

                        {/* Stock Information */}
                        <div className="mt-1">
                          <p className={`text-xs ${
                            item.stock < 10 ? 'text-red-600' : 'text-gray-500'
                          }`}>
                            {item.stock < 10 
                              ? `Only ${item.stock} left in stock` 
                              : `${item.stock} available`
                            }
                          </p>
                        </div>

                        {/* Price Section with Discount Display */}
                        <div className="mt-1">
                          {item.finalPrice < item.price ? (
                            <>
                              <p className="text-sm text-gray-500 line-through">
                                Rs. {item.price.toLocaleString()}
                              </p>
                              <p className="text-lg font-bold text-blue-600">
                                Rs. {item.finalPrice.toLocaleString()}
                              </p>
                            </>
                          ) : (
                            <p className="text-lg font-bold text-blue-600">
                              Rs. {item.price.toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        {/* Quantity Controls */}
                        <div className="flex items-center border border-gray-300 rounded-lg">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.id, item.quantity - 1)
                            }
                            className="p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className={`px-4 py-2 font-medium min-w-12 text-center ${
                            isAtStockLimit(item) ? 'text-orange-600' : 'text-gray-900'
                          }`}>
                            {item.quantity}
                            {isAtStockLimit(item) && (
                              <span className="block text-sm  text-orange-600 mt-1">Reach Stock LImit</span>
                            )}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.id, item.quantity + 1)
                            }
                            className={`p-2 hover:bg-gray-100 rounded-r-lg ${
                              isAtStockLimit(item) 
                                ? 'text-gray-400 cursor-not-allowed' 
                                : 'text-gray-600'
                            }`}
                            disabled={isAtStockLimit(item)}
                            title={isAtStockLimit(item) ? "Maximum quantity reached" : ""}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 text-right">
                      <span className="text-sm text-gray-500">Subtotal: </span>
                      <span className="text-lg font-bold text-gray-900">
                        Rs. {(item.finalPrice * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-xl shadow-md p-6 h-fit">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Order Summary
            </h3>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">
                  Rs. {getTotalPrice().toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery:</span>
                <span className="font-medium">
                  {deliveryFee === 0 ? (
                    <span className="text-green-600">FREE</span>
                  ) : (
                    `Rs. ${deliveryFee.toLocaleString()}`
                  )}
                </span>
              </div>
              {deliveryFee === 0 && getTotalPrice() > 5000 && (
                <p className="text-green-600 text-xs">
                  Free delivery on orders over Rs. 5,000
                </p>
              )}
              <div className="border-t pt-3 flex justify-between">
                <span className="text-lg font-semibold text-gray-900">
                  Total:
                </span>
                <span className="text-lg font-bold text-blue-600">
                  Rs. {total.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Checkout Button with Stock Validation */}
            {items.some(item => item.quantity > item.stock) ? (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center">
                  <AlertTriangle className="h-4 w-4 text-red-500 mr-2" />
                  <p className="text-red-700 text-sm">
                    Please adjust quantities to available stock before checkout
                  </p>
                </div>
              </div>
            ) : null}

            <div className="space-y-3">
              <Link
                to="/checkout"
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors flex items-center justify-center ${
                  items.some(item => item.quantity > item.stock)
                    ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
                onClick={(e) => {
                  if (items.some(item => item.quantity > item.stock)) {
                    e.preventDefault();
                  }
                }}
              >
                Proceed to Checkout
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>

              <Link
                to="/shop"
                className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center block"
              >
                Continue Shopping
              </Link>
            </div>

            {/* Promo Code */}
            <div className="mt-6 pt-6 border-t">
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Promo code"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors">
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;