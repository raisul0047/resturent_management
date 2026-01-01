"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import Image from "next/image";
import jsPDF from "jspdf";

interface Order {
  _id: string;
  customerName: string;
  phoneNumber: string;
  tableNumber: number;
  items: any[];
  totalAmount: number;
  status: string;
  estimatedTime: number;
  createdAt: string;
}

interface MenuItem {
  _id?: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  available: boolean;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"orders" | "menu" | "customers">("orders");
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState<MenuItem>({
    name: "",
    description: "",
    price: "" as any,
    image: "",
    category: "",
    available: true,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [useUrl, setUseUrl] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
    } else {
      fetchOrders();
      fetchMenuItems();
      fetchCustomers();
    }
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      toast.error("Failed to fetch orders");
    }
  };

  const fetchMenuItems = async () => {
    try {
      const res = await fetch("/api/menu");
      const data = await res.json();
      setMenuItems(data);
    } catch (error) {
      toast.error("Failed to fetch menu items");
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await fetch("/api/customers/all");
      const data = await res.json();
      setCustomers(data);
    } catch (error) {
      console.error("Failed to fetch customers");
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        toast.success("Order status updated!");
        fetchOrders();
      }
    } catch (error) {
      toast.error("Failed to update order");
    }
  };

  const updateOrderTime = async (orderId: string, estimatedTime: number) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estimatedTime }),
      });

      if (res.ok) {
        toast.success("Estimated time updated!");
        fetchOrders();
      }
    } catch (error) {
      toast.error("Failed to update time");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadFile = async () => {
    if (!selectedFile) return null;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        return data.url;
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to upload file");
        return null;
      }
    } catch (error) {
      toast.error("Failed to upload file");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const addMenuItem = async () => {
    try {
      let imageUrl = newItem.image;

      // Upload file if selected
      if (selectedFile && !useUrl) {
        const uploadedUrl = await uploadFile();
        if (!uploadedUrl) return; // Upload failed
        imageUrl = uploadedUrl;
      }

      const itemData = {
        ...newItem,
        price: parseFloat(newItem.price as any) || 0,
        image: imageUrl,
      };
      
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemData),
      });

      if (res.ok) {
        toast.success("Menu item added!");
        setShowAddItem(false);
        setNewItem({
          name: "",
          description: "",
          price: "" as any,
          image: "",
          category: "",
          available: true,
        });
        setSelectedFile(null);
        setImagePreview(null);
        setUseUrl(false);
        fetchMenuItems();
      }
    } catch (error) {
      toast.error("Failed to add menu item");
    }
  };

  const toggleAvailability = async (itemId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/menu/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: !currentStatus }),
      });

      if (res.ok) {
        toast.success(`Item marked as ${!currentStatus ? "available" : "unavailable"}`);
        fetchMenuItems();
      }
    } catch (error) {
      toast.error("Failed to update item");
    }
  };

  const printBill = (order: Order) => {
    try {
      const doc = new jsPDF();
      
      // Restaurant Logo (decorative box as placeholder for logo)
      doc.setFillColor(255, 87, 34); // Orange color
      doc.circle(105, 15, 8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("A&A", 105, 17, { align: "center" });
      
      // Restaurant Name
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.text("Adda and Aroma", 105, 30, { align: "center" });
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Restaurant Bill", 105, 37, { align: "center" });
      
      // Customer Info
      doc.setFontSize(10);
      doc.text(`Customer: ${order.customerName}`, 20, 50);
      doc.text(`Phone: ${order.phoneNumber}`, 20, 57);
      doc.text(`Table: ${order.tableNumber}`, 20, 64);
      doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`, 20, 71);
      
      // Line separator
      doc.setLineWidth(0.5);
      doc.line(20, 77, 190, 77);
      
      // Table Header
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Item", 20, 87);
      doc.text("Qty", 120, 87);
      doc.text("Price", 145, 87);
      doc.text("Total", 170, 87);
      
      // Line under header
      doc.setLineWidth(0.3);
      doc.line(20, 90, 190, 90);
      
      // Items
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      let yPosition = 100;
      
      order.items.forEach((item) => {
        // Check if we need a new page
        if (yPosition > 260) {
          doc.addPage();
          yPosition = 20;
        }
        
        const itemTotal = item.price * item.quantity;
        
        // Handle long item names (wrap text)
        const itemName = item.name.length > 35 ? item.name.substring(0, 35) + "..." : item.name;
        
        doc.text(itemName, 20, yPosition);
        doc.text(item.quantity.toString(), 125, yPosition);
        doc.text(`taka ${item.price}`, 145, yPosition);
        doc.text(`taka ${itemTotal}`, 170, yPosition);
        
        yPosition += 10;
      });
      
      // Line before total
      yPosition += 5;
      doc.setLineWidth(0.5);
      doc.line(20, yPosition, 190, yPosition);
      
      // Total Amount
      yPosition += 10;
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Total Amount:", 100, yPosition);
      doc.setTextColor(255, 87, 34); // Orange color
      doc.text(`taka ${order.totalAmount}`, 170, yPosition);
      
      // Signature Section
      doc.setTextColor(0, 0, 0);
      yPosition += 25;
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Customer Signature:", 20, yPosition);
      doc.setLineWidth(0.3);
      doc.line(60, yPosition, 110, yPosition);
      
      doc.text("Authorized Signature:", 130, yPosition);
      doc.line(170, yPosition, 190, yPosition);
      
      // Footer
      yPosition += 15;
      doc.setFontSize(9);
      doc.setFont("helvetica", "italic");
      doc.text("Thank you for dining with us at Adda and Aroma!", 105, yPosition, { align: "center" });
      
      // Save the PDF
      const filename = `AddaAndAroma_Bill_${order.customerName}_${Date.now()}.pdf`;
      doc.save(filename);
      
      toast.success("Bill printed! Order moved to Customers tab.");
      
      // Refresh orders and customers to update the view
      fetchOrders();
      fetchCustomers();
      
      // Switch to customers tab to show the result
      setTimeout(() => {
        setActiveTab("customers");
      }, 1500);
    } catch (error) {
      console.error("Print error:", error);
      toast.error("Failed to print bill");
    }
  };

  const logout = () => {
    sessionStorage.removeItem("adminToken");
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-gradient-to-r from-rose-600 to-red-600 shadow-2xl">
        <div className="container mx-auto px-4 py-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
                <span className="text-rose-600 text-lg font-bold">A&A</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Adda and Aroma
                </h1>
                <p className="text-rose-100 text-sm">Admin Dashboard</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="bg-white text-rose-600 px-6 py-3 rounded-xl hover:bg-rose-50 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 flex-wrap">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-md ${ 
              activeTab === "orders"
                ? "bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg transform scale-105"
                : "bg-white text-gray-700 hover:bg-rose-50 border-2 border-rose-100"
            }`}
          >
            📋 Pending Orders ({orders.filter(o => o.status !== 'delivered').length})
          </button>
          <button
            onClick={() => setActiveTab("menu")}
            className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-md ${
              activeTab === "menu"
                ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg transform scale-105"
                : "bg-white text-gray-700 hover:bg-amber-50 border-2 border-amber-100"
            }`}
          >
            🍽️ Menu Items ({menuItems.length})
          </button>
          <button
            onClick={() => setActiveTab("customers")}
            className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-md ${
              activeTab === "customers"
                ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105"
                : "bg-white text-gray-700 hover:bg-blue-50 border-2 border-blue-100"
            }`}
          >
            👥 Customers ({customers.length})
          </button>
        </div>

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.filter(order => order.status !== 'delivered').length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                No pending orders
              </div>
            ) : (
              orders.filter(order => order.status !== 'delivered').map((order) => (
                <div
                  key={order._id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">
                        {order.customerName}
                      </h3>
                      <p className="text-gray-600">
                        Table {order.tableNumber} • {order.phoneNumber}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">
                        ৳{order.totalAmount}
                      </p>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order._id, e.target.value)
                        }
                        className="mt-2 px-3 py-1 border border-gray-300 rounded-lg text-sm"
                      >
                        <option value="pending">Pending</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="font-semibold mb-2">Items:</h4>
                    <ul className="space-y-1">
                      {order.items.map((item, index) => (
                        <li key={index} className="flex justify-between">
                          <span>
                            {item.name} x{item.quantity}
                          </span>
                          <span className="font-semibold">
                            ৳{(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium">
                      Estimated Time (min):
                    </label>
                    <input
                      type="number"
                      value={order.estimatedTime}
                      onChange={(e) =>
                        updateOrderTime(order._id, parseInt(e.target.value))
                      }
                      className="w-20 px-3 py-1 border border-gray-300 rounded-lg"
                      min="1"
                    />
                  </div>

                  {/* Print Bill Button - shows after order is delivered */}
                  {order.status === "delivered" && (
                    <div className="mt-4 pt-4 border-t">
                      <button
                        onClick={() => printBill(order)}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                          />
                        </svg>
                        Print Bill
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Menu Tab */}
        {activeTab === "menu" && (
          <>
            <button
              onClick={() => setShowAddItem(true)}
              className="mb-6 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              + Add New Item
            </button>

            <div className="grid md:grid-cols-3 gap-6">
              {menuItems.map((item) => (
                <div
                  key={item._id}
                  className="bg-white rounded-lg shadow-md overflow-hidden"
                >
                  <div className="relative h-48 bg-gray-200">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold">{item.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">
                      {item.description}
                    </p>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-lg font-bold text-green-600">
                        ৳{item.price}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.available
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {item.available ? "Available" : "Unavailable"}
                      </span>
                    </div>
                    <button
                      onClick={() => toggleAvailability(item._id!, item.available)}
                      className={`w-full py-2 rounded-lg font-semibold transition ${
                        item.available
                          ? "bg-red-100 text-red-700 hover:bg-red-200"
                          : "bg-green-100 text-green-700 hover:bg-green-200"
                      }`}
                    >
                      {item.available ? "Mark Unavailable" : "Mark Available"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Customers Tab */}
        {activeTab === "customers" && (
          <div className="space-y-4">
            {customers.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                No customers yet
              </div>
            ) : (
              <div className="space-y-4">
                {customers.map((customer) => {
                  const deliveredOrders = orders.filter(
                    o => o.status === 'delivered' && 
                    o.customerName === customer.name && 
                    o.phoneNumber === customer.phoneNumber
                  );
                  
                  return (
                    <div
                      key={customer._id}
                      className="bg-white rounded-lg shadow-md p-6"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">
                            {customer.name}
                          </h3>
                          <p className="text-gray-600">{customer.phoneNumber}</p>
                          <p className="text-sm text-gray-500">
                            Current Table: {customer.tableNumber}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            customer.currentOrderId
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                          }`}>
                            {customer.currentOrderId ? "Active Order" : "No Active Order"}
                          </span>
                        </div>
                      </div>
                      
                      <div className="border-t pt-3 mb-4">
                        <p className="text-sm text-gray-600 mb-1">
                          <span className="font-semibold">Total Orders:</span> {deliveredOrders.length}
                        </p>
                        <p className="text-sm text-gray-500 mb-1">
                          <span className="font-semibold">Member since:</span>{" "}
                          {new Date(customer.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-gray-500">
                          <span className="font-semibold">Last visit:</span>{" "}
                          {new Date(customer.updatedAt).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Order History */}
                      {deliveredOrders.length > 0 && (
                        <div className="border-t pt-4">
                          <h4 className="font-semibold text-gray-800 mb-3">Order History</h4>
                          <div className="space-y-3">
                            {deliveredOrders.map((order) => (
                              <div
                                key={order._id}
                                className="bg-gray-50 rounded-lg p-4"
                              >
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <p className="text-sm text-gray-500">
                                      {new Date(order.createdAt).toLocaleString()}
                                    </p>
                                    <p className="text-xs text-gray-400">Table {order.tableNumber}</p>
                                  </div>
                                  <span className="text-lg font-bold text-green-600">
                                    ৳{order.totalAmount}
                                  </span>
                                </div>
                                <div className="mt-2">
                                  <p className="text-xs font-semibold text-gray-600 mb-1">Items:</p>
                                  <ul className="space-y-1">
                                    {order.items.map((item, index) => (
                                      <li key={index} className="text-xs text-gray-600 flex justify-between">
                                        <span>{item.name} x{item.quantity}</span>
                                        <span>৳{item.price * item.quantity}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                
                                {/* Print Bill Button */}
                                <button
                                  onClick={() => printBill(order)}
                                  className="mt-3 w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-xs font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2"
                                >
                                  <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                    />
                                  </svg>
                                  Print Bill
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Add Item Modal */}
        {showAddItem && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-6">Add New Menu Item</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Item Name"
                  value={newItem.name}
                  onChange={(e) =>
                    setNewItem({ ...newItem, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg"
                />
                <textarea
                  placeholder="Description"
                  value={newItem.description}
                  onChange={(e) =>
                    setNewItem({ ...newItem, description: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg"
                  rows={3}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (Taka ৳)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 450"
                    value={newItem.price || ""}
                    onChange={(e) =>
                      setNewItem({ ...newItem, price: e.target.value as any })
                    }
                    className="w-full px-4 py-2 border rounded-lg"
                    min="0"
                    step="1"
                  />
                </div>
                {/* Image Upload Section */}
                <div className="border-t border-b py-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-gray-700">
                      Image
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setUseUrl(!useUrl);
                        if (!useUrl) {
                          setSelectedFile(null);
                          setImagePreview(null);
                        }
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      {useUrl ? "Use File Upload" : "Use URL Instead"}
                    </button>
                  </div>

                  {!useUrl ? (
                    <div>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                        onChange={handleFileSelect}
                        className="w-full px-4 py-2 border rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Supported: JPG, PNG, GIF, WebP (Max 5MB)
                      </p>
                      {imagePreview && (
                        <div className="mt-3">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full h-48 object-cover rounded-lg border"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      placeholder="Image URL"
                      value={newItem.image}
                      onChange={(e) =>
                        setNewItem({ ...newItem, image: e.target.value })
                      }
                      className="w-full px-4 py-2 border rounded-lg"
                    />
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Category"
                  value={newItem.category}
                  onChange={(e) =>
                    setNewItem({ ...newItem, category: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg"
                />
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newItem.available}
                    onChange={(e) =>
                      setNewItem({ ...newItem, available: e.target.checked })
                    }
                  />
                  <span>Available</span>
                </label>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  onClick={addMenuItem}
                  disabled={uploading}
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                  {uploading ? "Uploading..." : "Add Item"}
                </button>
                <button
                  onClick={() => {
                    setShowAddItem(false);
                    setSelectedFile(null);
                    setImagePreview(null);
                    setUseUrl(false);
                  }}
                  disabled={uploading}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
