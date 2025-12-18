// @ts-nocheck
import React, { useEffect, useMemo, useState } from "react";
import { Search, Plus, Edit, Trash2, Package, AlertTriangle, X, BarChart3 } from "lucide-react";
import { apiClient, Product } from "../../services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const CATEGORIES = ["all", "protein", "supplements", "equipment", "accessories", "nutrition", "fitness"] as const;

// ✅ Extend Product type to add fields UI needs
type ExtendedProduct = Product & {
  status?: "active" | "inactive";
  visibility?: "public" | "private";
  sales?: number;
  isFeatured?: boolean;
  isOnSale?: boolean;
};

// ✅ Default empty form values
const emptyForm: Partial<ExtendedProduct> = {
  name: "",
  category: "protein",
  price: 0,
  stock: 0,
  discountPercentage: 0,
  description: "",
  status: "active",
  visibility: "public",
  isFeatured: false,
  isOnSale: false,
};

const AdminProducts: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<(typeof CATEGORIES)[number]>("all");
  const [items, setItems] = useState<ExtendedProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // modal/edit state
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Partial<ExtendedProduct>>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // ===== API calls =====
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = {
        page: 1,
        limit: 100,
      };
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (filterCategory !== "all") params.category = filterCategory;

      const response = await apiClient.getAllProducts(params);
      const list = (response as any)?.items ?? (response as any)?.data?.items ?? (response as any)?.data ?? [];
      setItems(list as ExtendedProduct[]);
    } catch (err: any) {
      setError(err?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const createProduct = async (payload: Partial<Product>) => {
    const response = await apiClient.createProduct(payload);
    return (response as any)?.data ?? response;
  };

  const updateProduct = async (id: string, payload: Partial<Product>) => {
    const response = await apiClient.updateProduct(id, payload);
    return (response as any)?.data ?? response;
  };

  const deleteProduct = async (id: string) => {
    await apiClient.deleteProduct(id);
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadProducts(), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, filterCategory]);

  // ===== Derived stats =====
  const stats = useMemo(() => {
    const totalProducts = items.length;
    const lowStock = items.filter(p => p.stock <= 10).length;
    const totalValue = items.reduce((sum, p) => sum + (p.price * p.stock), 0);
    const categoriesCount = new Set(items.map(p => p.category)).size;
    return { totalProducts, lowStock, totalValue, categoriesCount };
  }, [items]);

  // ===== Low Stock Products PDF =====
  const downloadLowStockPDF = () => {
    const lowStockProducts = items.filter(p => p.stock <= 10);
    
    if (lowStockProducts.length === 0) {
      toast.info("No low stock products found");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Low Stock Products Report", 14, 15);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 22);
    doc.text(`Total low stock items: ${lowStockProducts.length}`, 14, 28);

    const columns = [
      "Product Name",
      "SKU",
      "Category",
      "Current Stock",
      "Price (Rs.)",
      "Status"
    ];

    const rows = lowStockProducts.map((p) => [
      p.name || "N/A",
      p.sku || p._id?.substring(0, 8) || "N/A",
      p.category?.toUpperCase() || "N/A",
      p.stock?.toString() || "0",
      p.price?.toLocaleString() || "0",
      p.status?.toUpperCase() || "N/A"
    ]);

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 35,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [220, 53, 69] }, // Red color for low stock
      alternateRowStyles: { fillColor: [255, 240, 240] }
    });

    doc.save(`low_stock_products_${Date.now()}.pdf`);
    toast.success("Low stock PDF generated successfully!");
  };

  // ===== Stock Levels Bar Chart PDF =====
  // ===== Enhanced Stock Levels Bar Chart PDF =====
const downloadStockChartPDF = () => {
  if (items.length === 0) {
    toast.info("No products available for chart");
    return;
  }

  const doc = new jsPDF();
  
  // Header with gradient background effect
  doc.setFillColor(41, 128, 185);
  doc.rect(0, 0, 220, 30, 'F');
  
  // Title
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text("STOCK LEVELS ANALYSIS", 105, 17, { align: "center" });
  
  // Subtitle
  doc.setFontSize(10);
  doc.setTextColor(240, 240, 240);
  doc.text("Inventory Visualization Report", 105, 24, { align: "center" });

  // Summary cards at the top
  const summaryY = 40;
  doc.setFontSize(8);
  
  // Total Products card
  doc.setFillColor(52, 152, 219);
  doc.roundedRect(14, summaryY, 45, 20, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont(undefined, 'bold');
  doc.text("TOTAL PRODUCTS", 26, summaryY + 7, { align: "center" });
  doc.setFontSize(12);
  doc.text(items.length.toString(), 26, summaryY + 15, { align: "center" });

  // Low Stock card
  doc.setFillColor(231, 76, 60);
  doc.roundedRect(64, summaryY, 45, 20, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont(undefined, 'bold');
  doc.text("LOW STOCK", 86, summaryY + 7, { align: "center" });
  doc.setFontSize(12);
  doc.text(items.filter(p => p.stock <= 10).length.toString(), 86, summaryY + 15, { align: "center" });

  // Out of Stock card
  doc.setFillColor(149, 165, 166);
  doc.roundedRect(114, summaryY, 45, 20, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont(undefined, 'bold');
  doc.text("OUT OF STOCK", 136, summaryY + 7, { align: "center" });
  doc.setFontSize(12);
  doc.text(items.filter(p => p.stock === 0).length.toString(), 136, summaryY + 15, { align: "center" });

  // Total Value card
  doc.setFillColor(46, 204, 113);
  doc.roundedRect(164, summaryY, 45, 20, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont(undefined, 'bold');
  doc.text("TOTAL VALUE", 186, summaryY + 7, { align: "center" });
  doc.setFontSize(8);
  doc.text(`Rs. ${stats.totalValue.toLocaleString()}`, 186, summaryY + 15, { align: "center" });

  // Chart section
  const chartStartY = summaryY + 35;
  
  // Chart title
  doc.setFontSize(14);
  doc.setTextColor(44, 62, 80);
  doc.setFont(undefined, 'bold');
  doc.text("STOCK LEVELS DISTRIBUTION", 14, chartStartY - 5);

  // Sort products by stock level and take top 12 for better spacing
  const sortedProducts = [...items]
    .sort((a, b) => (b.stock || 0) - (a.stock || 0))
    .slice(0, 12);

  const maxStock = Math.max(...sortedProducts.map(p => p.stock || 0));
  const chartWidth = 150;
  const chartStartX = 40;
  const barHeight = 10;
  const gap = 14;

  // Chart container
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.rect(14, chartStartY, 190, sortedProducts.length * gap + 30);

  // Draw bars and labels
  sortedProducts.forEach((product, index) => {
    const yPos = chartStartY + 15 + (index * gap);
    const barLength = (product.stock / maxStock) * chartWidth;
    
    // Product name with category
    const productName = product.name.length > 20 
      ? product.name.substring(0, 20) + "..." 
      : product.name;
    
    doc.setFontSize(8);
    doc.setTextColor(60, 60, 60);
    doc.setFont(undefined, 'normal');
    doc.text(productName, 16, yPos + 3);
    
    // Category badge
    doc.setFontSize(6);
    doc.setTextColor(100, 100, 100);
    doc.text(product.category.toUpperCase(), 16, yPos + 7);
    
    // Stock quantity with colored indicator
    doc.setFontSize(9);
    doc.setFont(undefined, 'bold');
    
    // Color code based on stock level
    if (product.stock === 0) {
      doc.setTextColor(149, 165, 166); // Gray for out of stock
    } else if (product.stock <= 10) {
      doc.setTextColor(231, 76, 60); // Red for low stock
    } else if (product.stock <= 25) {
      doc.setTextColor(230, 126, 34); // Orange for medium stock
    } else {
      doc.setTextColor(46, 204, 113); // Green for good stock
    }
    
    doc.text(product.stock.toString(), chartStartX + chartWidth + 8, yPos + 5);
    
    // Bar with gradient effect (simulated)
    if (product.stock === 0) {
      doc.setFillColor(149, 165, 166); // Gray
    } else if (product.stock <= 10) {
      doc.setFillColor(231, 76, 60); // Red
    } else if (product.stock <= 25) {
      doc.setFillColor(230, 126, 34); // Orange
    } else {
      doc.setFillColor(46, 204, 113); // Green
    }
    
    doc.roundedRect(chartStartX, yPos - 3, barLength, barHeight, 2, 2, 'F');
    
    // Percentage inside bar for larger stocks
    if (barLength > 40) {
      doc.setFontSize(7);
      doc.setTextColor(255, 255, 255);
      doc.setFont(undefined, 'bold');
      const percentage = Math.round((product.stock / maxStock) * 100);
      //doc.text(`${percentage}%`, chartStartX + 5, yPos + 3);
    }
    
    // Bar background
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.roundedRect(chartStartX, yPos - 3, chartWidth, barHeight, 2, 2, 'S');
  });

  // Legend
  const legendY = chartStartY + sortedProducts.length * gap + 25;
  doc.setFontSize(9);
  doc.setTextColor(44, 62, 80);
  doc.setFont(undefined, 'bold');
  doc.text("STOCK STATUS LEGEND", 14, legendY);

  // Legend items
  const legendItems = [
    { color: [46, 204, 113], text: "Good Stock (>25)" },
    { color: [230, 126, 34], text: "Medium Stock (11-25)" },
    { color: [231, 76, 60], text: "Low Stock (1-10)" },
    { color: [149, 165, 166], text: "Out of Stock" }
  ];

  legendItems.forEach((item, index) => {
    const xPos = 14 + (index * 45);
    doc.setFillColor(item.color[0], item.color[1], item.color[2]);
    doc.rect(xPos, legendY + 5, 8, 8, 'F');
    doc.setFontSize(7);
    doc.setTextColor(80, 80, 80);
    doc.setFont(undefined, 'normal');
    doc.text(item.text, xPos + 12, legendY + 10);
  });

  // Detailed statistics section
  const statsY = legendY + 25;
  doc.setFillColor(247, 247, 247);
  doc.rect(14, statsY, 190, 35, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(14, statsY, 190, 35);

  doc.setFontSize(10);
  doc.setTextColor(44, 62, 80);
  doc.setFont(undefined, 'bold');
  doc.text("INVENTORY STATISTICS", 105, statsY + 8, { align: "center" });

  // Statistics columns
  const statsData = [
    { label: "Average Stock", value: Math.round(items.reduce((sum, p) => sum + (p.stock || 0), 0) / items.length) },
    { label: "Maximum Stock", value: maxStock },
    { label: "Total Inventory Value", value: `Rs. ${stats.totalValue.toLocaleString()}` },
    { label: "Categories", value: stats.categoriesCount },
    { label: "Stock Turnover Rate", value: `${Math.round((items.reduce((sum, p) => sum + (p.sales || 0), 0) / items.reduce((sum, p) => sum + (p.stock || 0), 1)) * 100)}%` },
    { label: "Stock Coverage", value: `${Math.round((items.filter(p => p.stock > 0).length / items.length) * 100)}%` }
  ];

  statsData.forEach((stat, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const xPos = 20 + (col * 60);
    const yPos = statsY + 18 + (row * 8);
    
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text(stat.label, xPos, yPos);
    doc.setFontSize(8);
    doc.setTextColor(44, 62, 80);
    doc.setFont(undefined, 'bold');
    doc.text(stat.value.toString(), xPos, yPos + 4);
  });

  // Footer
  const footerY = statsY + 40;
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  doc.text(`Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 105, footerY, { align: "center" });
  doc.text(`Total Products Analyzed: ${items.length}`, 105, footerY + 4, { align: "center" });

  doc.save(`stock_analysis_report_${Date.now()}.pdf`);
  toast.success(" Stock analysis PDF generated successfully!");
};
  // ===== Existing Handlers =====
  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (p: Product) => {
    setEditingId(p._id || null);
    setForm({
      ...emptyForm,
      ...p,
      status: p.status === "active" || p.status === "inactive" ? p.status : "active",
      images: p.images && p.images.length > 0 ? [
        {
          url: p.images[0].url,
          alt: p.images[0].alt,
          isPrimary: true,
        },
      ] : [],
    });
    setShowModal(true);
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!confirm("Delete this product? This action cannot be undone.")) return;
    try {
      await deleteProduct(id);
      setItems(prev => prev.filter(p => p._id !== id));
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete product");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<ExtendedProduct> = {
        name: form.name?.trim(),
        category: form.category || "protein",
        price: Number(form.price) || 0,
        stock: Number(form.stock) || 0,
        discountPercentage: Number(form.discountPercentage ?? 0),
        status: form.status || "active",
        sku: form.sku?.trim(),
        description: form.description?.trim(),
        visibility: form.visibility || "public",
        isFeatured: form.isFeatured || false,
        isOnSale: form.isOnSale || false,
      };

      const imageUrl = (form as any).images?.[0]?.url?.trim();
      if (imageUrl) {
        payload.images = [
          {
            url: imageUrl,
            alt: (form as any).images[0].alt || form.name || "",
            isPrimary: true,
          },
        ];
      }

      if (editingId) {
        const updated = await updateProduct(editingId, payload);
        setItems(prev => prev.map(p => (p._id === editingId ? updated : p)));
        toast.success("Product updated successfully!");
      } else {
        const created = await createProduct(payload);
        setItems(prev => [created, ...prev]);
        toast.success("Product added successfully!");
      }

      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  // ===== Original PDF Download =====
  const downloadProductsPDF = () => {
    if (!items || items.length === 0) {
      alert("No products to export");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Products Report", 14, 15);

    const columns = [
      "Name",
      "SKU",
      "Category",
      "Price (Rs.)",
      "Stock",
      "Discount %",
      "Sales",
      "Status",
      "Visibility",
    ];

    const rows = items.map((p) => [
      p.name || "",
      p.sku || p._id || "",
      p.category || "",
      p.price?.toLocaleString() || 0,
      p.stock || 0,
      p.discountPercentage || 0,
      p.sales || 0,
      p.status || "",
      p.visibility || "",
    ]);

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 20,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [0, 102, 204] },
    });

    doc.save(`products_report_${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header + Add */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Product Management</h2>
          <p className="text-gray-600">Manage inventory, pricing, and product information</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={openAddModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </button>
          <button
            onClick={downloadLowStockPDF}
            className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center"
          >
            <AlertTriangle className="h-4 w-4 mr-2" />
            Low Stock Report Download
          </button>
          <button
            onClick={downloadStockChartPDF}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors flex items-center"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Stock Analyzing PDF
          </button>
        </div>
      </div>

      {/* Rest of your existing JSX remains the same */}
      {/* Inventory Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Low Stock Items</p>
              <p className="text-2xl font-bold text-red-600">{stats.lowStock}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Value</p>
              <p className="text-2xl font-bold text-green-600">Rs. {stats.totalValue.toLocaleString()}</p>
            </div>
            <Package className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Categories</p>
              <p className="text-2xl font-bold text-purple-600">{stats.categoriesCount}</p>
            </div>
            <Package className="h-8 w-8 text-purple-600" />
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
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center space-x-4">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as typeof CATEGORIES[number])}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category === "all" ? "All Categories" : category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : error ? (
            <div className="p-8 text-center text-red-600">{error}</div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Product</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Category</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Price</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Stock</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Discount</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Sales</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((product) => (
                  <tr key={product._id || product.sku || product.name} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                          {product.images && product.images.length > 0 ? (
                            <img 
                              src={product.images[0].url} 
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <Package className="h-6 w-6 text-gray-600" />
                          )}
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-500">SKU: {product.sku || product._id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">Rs. {product.price.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <span
                          className={`text-sm font-medium ${
                            product.stock <= 10 ? "text-red-600" : "text-gray-900"
                          }`}
                        >
                          {product.stock}
                        </span>
                        {product.stock <= 10 && (
                          <AlertTriangle className="h-4 w-4 text-red-500 ml-2" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{product.discountPercentage || 0}%</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{product.sales || 0} sold</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          product.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                      No products found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h3 className="text-lg font-semibold">{editingId ? "Edit Product" : "Add Product"}</h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Whey Protein Isolate"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SKU (optional)</label>
                  <input
                    type="text"
                    value={form.sku ?? ""}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., WP-ISO-1KG"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as Product["category"] })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {CATEGORIES.filter(c => c !== "all").map((c) => (
                      <option key={c} value={c}>
                        {c.charAt(0).toUpperCase() + c.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={form.status || "active"}
                    onChange={(e) => setForm({ ...form, status: e.target.value as "active" | "inactive" })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (Rs.)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={75}
                    value={form.discountPercentage}
                    onChange={(e) => setForm({ ...form, discountPercentage: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
                  <select
                    value={form.visibility || "public"}
                    onChange={(e) => setForm({ ...form, visibility: e.target.value as "public" | "private" })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Featured Product</label>
                  <select
                    value={form.isFeatured ? "true" : "false"}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.value === "true" })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">On Sale</label>
                  <select
                    value={form.isOnSale ? "true" : "false"}
                    onChange={(e) => setForm({ ...form, isOnSale: e.target.value === "true" })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={form.description ?? ""}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Short product description..."
                  />
                </div>

                {/* Image URL input */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Primary Image URL</label>
                  <input
                    type="url"
                    value={(form as any).images?.[0]?.url || ""}
                    onChange={(e) => {
                      const nextUrl = e.target.value;
                      const currentAlt = (form as any).images?.[0]?.alt || "";
                      setForm({
                        ...form,
                        images: nextUrl
                          ? [
                              {
                                url: nextUrl,
                                alt: currentAlt,
                                isPrimary: true,
                              },
                            ]
                          : [],
                      } as any);
                    }}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="https://example.com/image.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">Paste a direct image URL. This will be used as the primary image.</p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image Alt Text (optional)</label>
                  <input
                    type="text"
                    value={(form as any).images?.[0]?.alt || ""}
                    onChange={(e) => {
                      const nextAlt = e.target.value;
                      const currentUrl = (form as any).images?.[0]?.url || "";
                      setForm({
                        ...form,
                        images: currentUrl
                          ? [
                              {
                                url: currentUrl,
                                alt: nextAlt,
                                isPrimary: true,
                              },
                            ]
                          : [],
                      } as any);
                    }}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe the image for accessibility"
                  />
                </div>

                {(form as any).images?.[0]?.url && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preview</label>
                    <div className="w-full h-48 rounded-lg overflow-hidden border bg-gray-50 flex items-center justify-center">
                      {/* eslint-disable-next-line jsx-a11y/alt-text */}
                      <img
                        src={(form as any).images[0].url}
                        className="h-full object-contain"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Update Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
};

export default AdminProducts;