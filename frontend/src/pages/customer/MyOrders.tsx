import React, { useEffect, useState } from "react";
import { 
  Loader2, 
  Eye, 
  Clock, 
  CheckCircle, 
  Truck, 
  X, 
  Package,
  MapPin,
  CreditCard,
  ChevronDown,
  ChevronUp,
  Calendar
} from "lucide-react";
import { apiClient, Order } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  processing: "bg-indigo-100 text-indigo-800 border-indigo-200",
  shipped: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  returned: "bg-gray-100 text-gray-800 border-gray-200",
};

const statusIcons = {
  pending: <Clock className="h-4 w-4" />,
  confirmed: <CheckCircle className="h-4 w-4" />,
  processing: <Package className="h-4 w-4" />,
  shipped: <Truck className="h-4 w-4" />,
  delivered: <CheckCircle className="h-4 w-4" />,
  cancelled: <X className="h-4 w-4" />,
  returned: <X className="h-4 w-4" />,
};

const statusSteps = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" }
];

const OrderStatusTracker: React.FC<{ currentStatus: string }> = ({ currentStatus }) => {
  const currentIndex = statusSteps.findIndex(step => step.key === currentStatus);
  
  return (
    <div className="flex items-center justify-between mb-4">
      {statusSteps.map((step, index) => (
        <React.Fragment key={step.key}>
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                index <= currentIndex
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "bg-gray-100 border-gray-300 text-gray-400"
              }`}
            >
              {statusIcons[step.key as keyof typeof statusIcons]}
            </div>
            <span
              className={`text-xs mt-2 text-center ${
                index <= currentIndex ? "text-blue-600 font-medium" : "text-gray-500"
              }`}
            >
              {step.label}
            </span>
          </div>
          {index < statusSteps.length - 1 && (
            <div
              className={`flex-1 h-1 mx-2 ${
                index < currentIndex ? "bg-blue-600" : "bg-gray-300"
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

const OrderCard: React.FC<{ 
  order: Order; 
  onCancel: (orderId: string) => void;
  onView: (order: Order) => void;
}> = ({ order, onCancel, onView }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300 overflow-hidden">
      {/* Order Header */}
      <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">
                Order #{order.orderNumber}
              </h3>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${statusColors[order.status]}`}>
                {statusIcons[order.status]}
                <span className="ml-1 capitalize">{order.status}</span>
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{new Date(order.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                <span>Total: Rs. {order.totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                <span>{order.items?.length || 0} items</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onView(order)}
              className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-200"
            >
              <Eye className="h-4 w-4" />
              View Details
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Status Tracker */}
        {!["cancelled", "returned"].includes(order.status) && (
          <div className="mt-6">
            <OrderStatusTracker currentStatus={order.status} />
          </div>
        )}
      </div>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="border-t border-gray-200 bg-gray-50 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Order Items */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Order Items</h4>
              <div className="space-y-3">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                    <div className="w-12 h-12 bg-gray-200 rounded-md flex items-center justify-center">
                      <Package className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">
                        Qty: {item.quantity} × Rs. {item.price?.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Information */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Shipping Details</h4>
              <div className="bg-white rounded-lg border p-4">
                
              </div>

              {/* Actions */}
              <div className="mt-4 flex flex-wrap gap-2">
                {order.status === "pending" && (
                  <button
                    onClick={() => onCancel(order._id)}
                    className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors font-medium"
                  >
                    Cancel Order
                  </button>
                )}
                <button className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                  Track Package
                </button>
                <button className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                  Get Help
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MyOrders: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchMyOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiClient.getOrders({ page: 1, limit: 50 });
      const ordersData: Order[] =
        response.data?.data || response.data?.orders || response.data || [];

      const myOrders = user?._id
        ? ordersData.filter((order) => order.user._id === user._id)
        : [];

      setOrders(myOrders);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to fetch orders");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      await apiClient.cancelOrder(orderId, "Cancelled by user");
      fetchMyOrders();
    } catch (err: any) {
      alert(err?.message || "Failed to cancel order");
    }
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    // You can implement a modal or navigate to order details page
    console.log("View order:", order);
  };

  useEffect(() => {
    if (user?._id) fetchMyOrders();
  }, [user?._id]);

  if (isLoading) {
    return (
      <div className="min-h-96 flex flex-col justify-center items-center py-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <div className="text-center">
            <p className="text-lg font-medium text-gray-900">Loading your orders</p>
            <p className="text-gray-500">We're fetching your order history</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-600 mt-2">Track and manage your orders</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center mb-6">
          <div className="flex flex-col items-center gap-3">
            <X className="h-8 w-8 text-red-500" />
            <div>
              <p className="text-red-800 font-medium text-lg">Error loading orders</p>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
            <button
              onClick={fetchMyOrders}
              className="mt-2 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {!isLoading && !error && orders.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-300">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No orders yet</h3>
          <p className="text-gray-500 mb-6">When you place orders, they'll appear here</p>
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium">
            Start Shopping
          </button>
        </div>
      )}

      {!isLoading && !error && orders.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              Showing <span className="font-medium">{orders.length}</span> orders
            </p>
            <div className="flex gap-2">
              <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option>All Status</option>
                <option>Pending</option>
                <option>Processing</option>
                <option>Shipped</option>
                <option>Delivered</option>
              </select>
              <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option>Sort by: Newest</option>
                <option>Sort by: Oldest</option>
                <option>Sort by: Price</option>
              </select>
            </div>
          </div>

          <div className="space-y-6">
            {orders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                onCancel={handleCancelOrder}
                onView={handleViewOrder}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;