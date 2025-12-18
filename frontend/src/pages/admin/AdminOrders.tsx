import React, { useState, useEffect } from 'react';
import { Search, Eye, Package, Truck, CheckCircle, Clock, Loader2 , FileDown } from 'lucide-react';
import { apiClient, Order } from '../../services/api';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // make sure this is imported


const AdminOrders: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0
  });

  const statusColors = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'confirmed': 'bg-blue-100 text-blue-800',
    'processing': 'bg-blue-100 text-blue-800',
    'shipped': 'bg-purple-100 text-purple-800',
    'delivered': 'bg-green-100 text-green-800',
    'cancelled': 'bg-red-100 text-red-800',
    'returned': 'bg-gray-100 text-gray-800'
  };

  const statusIcons = {
    'pending': <Clock className="h-4 w-4" />,
    'confirmed': <Package className="h-4 w-4" />,
    'processing': <Package className="h-4 w-4" />,
    'shipped': <Truck className="h-4 w-4" />,
    'delivered': <CheckCircle className="h-4 w-4" />,
    'cancelled': <Clock className="h-4 w-4" />,
    'returned': <Clock className="h-4 w-4" />
  };

  //---------PDF------------------------------------------------------------------
  const downloadOrdersPDF = () => {
  if (!orders || orders.length === 0) {
    alert("No orders to export");
    return;
  }

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 15;

  // Title
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text("ORDERS ANALYTICS REPORT", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  // Report period
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  const dates = orders.map(order => new Date(order.createdAt));
  const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
  const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
  doc.text(`Report Period: ${minDate.toLocaleDateString()} - ${maxDate.toLocaleDateString()}`, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 15;

  // Key Metrics Section
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text("KEY METRICS", 14, yPosition);
  yPosition += 8;

  // Calculate metrics
  const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
  const avgOrderValue = totalRevenue / orders.length;
  const deliveredOrders = orders.filter(order => order.status === 'delivered').length;
  const deliveryRate = (deliveredOrders / orders.length) * 100;
  
  // Payment method distribution
  const paymentMethods = orders.reduce((acc, order) => {
    acc[order.paymentMethod] = (acc[order.paymentMethod] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Status distribution
  const statusCounts = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Metrics table
  const metricsData = [
    ['Total Orders', stats.totalOrders.toString()],
    ['Total Revenue', `Rs. ${totalRevenue.toLocaleString()}`],
    ['Average Order Value', `Rs. ${avgOrderValue.toFixed(2)}`],
    ['Delivery Rate', `${deliveryRate.toFixed(1)}%`],
    ['Pending Orders', stats.pending.toString()],
  ];

  autoTable(doc, {
    head: [['Metric', 'Value']],
    body: metricsData,
    startY: yPosition,
    styles: { fontSize: 10, cellPadding: 3 },
    headStyles: { fillColor: [0, 102, 204] },
    margin: { left: 14, right: 14 }
  });

  yPosition = (doc as any).lastAutoTable.finalY + 10;

  // Payment Methods Distribution
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text("PAYMENT METHODS", 14, yPosition);
  yPosition += 8;

  const paymentData = Object.entries(paymentMethods).map(([method, count]) => [
    method.toUpperCase(),
    count.toString(),
    `${((count / orders.length) * 100).toFixed(1)}%`
  ]);

  autoTable(doc, {
    head: [['Method', 'Count', 'Percentage']],
    body: paymentData,
    startY: yPosition,
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [70, 130, 180] },
    margin: { left: 14, right: 14 }
  });

  yPosition = (doc as any).lastAutoTable.finalY + 10;

  // Order Status Distribution
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text("ORDER STATUS BREAKDOWN", 14, yPosition);
  yPosition += 8;

  const statusData = Object.entries(statusCounts).map(([status, count]) => [
    status.toUpperCase(),
    count.toString(),
    `${((count / orders.length) * 100).toFixed(1)}%`
  ]);

  autoTable(doc, {
    head: [['Status', 'Count', 'Percentage']],
    body: statusData,
    startY: yPosition,
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [34, 139, 34] },
    margin: { left: 14, right: 14 }
  });

  yPosition = (doc as any).lastAutoTable.finalY + 10;

  // Recent Orders Summary
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text("RECENT ORDERS SUMMARY", 14, yPosition);
  yPosition += 8;

  // Sort orders by date (newest first) and take top 10
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  const recentOrdersData = recentOrders.map((order) => [
    order.orderNumber || order._id.substring(0, 8),
    `${order.user.firstName} ${order.user.lastName}`.substring(0, 15),
    `Rs. ${order.totalPrice.toLocaleString()}`,
    order.paymentMethod,
    order.status.toUpperCase(),
    new Date(order.createdAt).toLocaleDateString()
  ]);

  autoTable(doc, {
    head: [['Order ID', 'Customer', 'Amount', 'Payment', 'Status', 'Date']],
    body: recentOrdersData,
    startY: yPosition,
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [128, 0, 128] },
    margin: { left: 14, right: 14 }
  });

  yPosition = (doc as any).lastAutoTable.finalY + 10;

  // Performance Insights
  if (orders.length > 1) {
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text("PERFORMANCE INSIGHTS", 14, yPosition);
    yPosition += 8;

    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    
    const insights = [];
    
    if (deliveryRate > 80) {
      insights.push("✓ Excellent delivery performance");
    } else if (deliveryRate < 50) {
      insights.push("Low delivery rate - needs attention");
    }
    
    if (stats.pending > orders.length * 0.3) {
      insights.push("High number of pending orders");
    }
    
    if (paymentMethods['card'] > orders.length * 0.7) {
      insights.push(" Strong preference for card payments");
    }
    
    if (insights.length === 0) {
      insights.push("Business operating within normal parameters");
    }

    insights.forEach((insight, index) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(`• ${insight}`, 16, yPosition);
      yPosition += 5;
    });
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Generated on ${new Date().toLocaleDateString()} | Page ${i} of ${totalPages}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  doc.save(`orders_analytics_report_${Date.now()}.pdf`);
  toast.success("Analytics PDF downloaded successfully!");
};


  // Fetch orders from API
  useEffect(() => {
    fetchOrders();
  }, [filterStatus, searchTerm]);

const fetchOrders = async () => {
  try {
    setIsLoading(true);
    setError(null);

    const params: any = {
      page: 1,
      limit: 100,
    };

    if (filterStatus !== "all") {
      params.status = filterStatus;
    }

    if (searchTerm.trim()) {
      params.search = searchTerm.trim();
    }

    const response = await apiClient.getAllOrders(params);

    // ✅ Flexible extraction of orders array
    const ordersData: Order[] =
      response.data?.data ||
      response.data?.orders ||
      response.data?.results ||
      response.data ||
      [];

    setOrders(ordersData);

    // ✅ Calculate stats
    const orderStats = {
      totalOrders: ordersData.length,
      pending: ordersData.filter((o) => o.status === "pending").length,
      processing: ordersData.filter((o) => o.status === "processing").length,
      shipped: ordersData.filter((o) => o.status === "shipped").length,
      delivered: ordersData.filter((o) => o.status === "delivered").length,
    };

    setStats(orderStats);
  } catch (err: any) {
    setError(err?.message || "Failed to fetch orders");
    toast.error(err?.message || "Failed to fetch orders");
  } finally {
    setIsLoading(false);
  }
};

  
  

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await apiClient.updateOrderStatus(orderId, {
        status: newStatus,
        notes: `Status updated to ${newStatus}`
      });

      toast.success(`Order status updated to ${newStatus}`);
      
      // Refresh orders
      fetchOrders();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update order status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Order Management</h2>
          <p className="text-gray-600">Track and manage customer orders</p>
        </div>
      </div>
      <button
  onClick={downloadOrdersPDF}
  className="absolute top-20 right-8 bg-green-600 text-white px-4 py-2 rounded-lg font-medium text-base hover:bg-green-700 transition-colors flex items-center gap-2"
>
  <FileDown className="h-4 w-4" />
  Download Order Analyze Report PDF
</button>


      {/* Order Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.totalOrders}</p>
            <p className="text-sm text-gray-600">Total Orders</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.processing}</p>
            <p className="text-sm text-gray-600">Processing</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{stats.shipped}</p>
            <p className="text-sm text-gray-600">Shipped</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{stats.delivered}</p>
            <p className="text-sm text-gray-600">Delivered</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center space-x-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading orders...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-12">
          <div className="text-red-500 text-lg mb-2">Error loading orders</div>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={fetchOrders}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Orders Table */}
      {!isLoading && !error && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Order ID</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Customer</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Total</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Payment</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Order Date</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className="font-medium text-blue-600">{order.orderNumber}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">
                        {order.user.firstName} {order.user.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{order.user.email}</p>
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      Rs. {order.totalPrice.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                        order.paymentMethod === 'card' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'
                      }`}>
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          statusColors[order.status as keyof typeof statusColors]
                        }`}>
                          {statusIcons[order.status as keyof typeof statusIcons]}
                          <span className="ml-1 capitalize">{order.status}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Eye className="h-4 w-4" />
                        </button>
                        <select
                          onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                          className="text-xs border border-gray-300 rounded px-2 py-1"
                          defaultValue=""
                        >
                          <option value="" disabled>Update Status</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-10 text-center text-gray-500">
                      No orders found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <ToastContainer />
    </div>
  );
};

export default AdminOrders;