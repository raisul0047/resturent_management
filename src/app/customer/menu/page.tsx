"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import toast, { Toaster } from "react-hot-toast";
import jsPDF from "jspdf";

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  available: boolean;
}

interface CartItem extends MenuItem {
  quantity: number;
}

export default function CustomerMenu() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  const [showCart, setShowCart] = useState(false);
  const [orderTime, setOrderTime] = useState<number | null>(null);
  const [existingOrder, setExistingOrder] = useState<any>(null);

  useEffect(() => {
    const info = sessionStorage.getItem("customerInfo");
    if (!info) {
      router.push("/customer/login");
    } else {
      const parsedInfo = JSON.parse(info);
      setCustomerInfo(parsedInfo);
      
      // Check for pending order
      if (parsedInfo.hasPendingOrder && parsedInfo.orderId) {
        loadPendingOrder(parsedInfo.orderId);
      }
    }
    fetchMenuItems();
  }, []);

  const loadPendingOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (res.ok) {
        const order = await res.json();
        if (order.status !== 'delivered') {
          setExistingOrder(order);
          setOrderTime(order.estimatedTime);
          toast.success("You have a pending order!");
        }
      }
    } catch (error) {
      console.error("Failed to load pending order");
    }
  };

  const fetchMenuItems = async () => {
    try {
      const res = await fetch("/api/menu");
      const data = await res.json();
      // Only show available items to customers
      setMenuItems(data.filter((item: MenuItem) => item.available));
    } catch (error) {
      toast.error("Failed to load menu items");
    }
  };

  const addToCart = (item: MenuItem) => {
    const existingItem = cart.find((cartItem) => cartItem._id === item._id);
    if (existingItem) {
      setCart(
        cart.map((cartItem) =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      );
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    toast.success(`${item.name} added to cart!`);
  };

  const updateQuantity = (id: string, change: number) => {
    setCart(
      cart
        .map((item) =>
          item._id === id
            ? { ...item, quantity: Math.max(0, item.quantity + change) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      toast.error("Cart is empty!");
      return;
    }

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerInfo.name,
          phoneNumber: customerInfo.phoneNumber,
          tableNumber: customerInfo.tableNumber,
          customerId: customerInfo.customerId,
          items: cart.map((item) => ({
            menuItem: item._id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
          totalAmount: getTotalAmount(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Order placed successfully!");
        setOrderTime(data.order.estimatedTime);
        setExistingOrder(data.order);
        setCart([]);
        setShowCart(false);
        
        // Update customer info with order ID
        const updatedInfo = {
          ...customerInfo,
          orderId: data.order._id,
          hasPendingOrder: true,
        };
        sessionStorage.setItem("customerInfo", JSON.stringify(updatedInfo));
      } else {
        toast.error(data.error || "Failed to place order");
        // If table is booked, redirect back to login
        if (data.error && data.error.includes("occupied")) {
          setTimeout(() => {
            router.push("/customer/login");
          }, 2000);
        }
      }
    } catch (error) {
      toast.error("Failed to place order");
    }
  };

  const generatePDF = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty!");
      return;
    }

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
      doc.text(`Customer: ${customerInfo?.name || "Guest"}`, 20, 50);
      doc.text(`Phone: ${customerInfo?.phoneNumber || "N/A"}`, 20, 57);
      doc.text(`Table: ${customerInfo?.tableNumber || "N/A"}`, 20, 64);
      doc.text(`Date: ${new Date().toLocaleString()}`, 20, 71);
      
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
      
      cart.forEach((item) => {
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
      doc.text(`taka ${getTotalAmount()}`, 170, yPosition);
      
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
      const filename = `AddaAndAroma_Bill_${customerInfo?.name || "guest"}_${Date.now()}.pdf`;
      doc.save(filename);
      
      toast.success("PDF bill downloaded!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-600 shadow-2xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-5">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-orange-600 text-sm font-bold">A&A</span>
                </div>
                <h1 className="text-3xl font-bold text-white">Adda and Aroma</h1>
              </div>
              {customerInfo && (
                <p className="text-orange-100 text-sm ml-13">
                  🍽️ {customerInfo.name} • Table {customerInfo.tableNumber}
                </p>
              )}
            </div>
            <button
              onClick={() => setShowCart(!showCart)}
              className="relative bg-white text-orange-600 px-6 py-3 rounded-xl hover:bg-orange-50 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              🛒 Cart ({cart.length})
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold animate-bounce">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Order Time Notification */}
      {orderTime && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 p-5 m-4 rounded-xl shadow-md">
          <p className="text-green-800 font-semibold text-lg">
            ✅ Order placed successfully! Estimated time: {orderTime} minutes
          </p>
        </div>
      )}

      {/* Existing Order Display */}
      {existingOrder && existingOrder.status !== 'delivered' && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 m-4">
          <h3 className="text-lg font-bold text-blue-800 mb-2">Your Current Order</h3>
          <div className="bg-white rounded-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="font-semibold">Status:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                existingOrder.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                existingOrder.status === 'preparing' ? 'bg-orange-100 text-orange-800' :
                existingOrder.status === 'ready' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {existingOrder.status.toUpperCase()}
              </span>
            </div>
            <div className="mb-3">
              <h4 className="font-semibold mb-1">Items:</h4>
              {existingOrder.items.map((item: any, index: number) => (
                <div key={index} className="flex justify-between text-sm">
                  <span>{item.name} x{item.quantity}</span>
                  <span>৳{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t pt-2">
              <span className="font-bold">Total:</span>
              <span className="font-bold text-orange-600">৳{existingOrder.totalAmount}</span>
            </div>
            <div className="mt-3 text-center text-sm text-blue-700">
              Estimated time: {existingOrder.estimatedTime} minutes
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Menu Items Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {menuItems.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition"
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
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {item.name}
                  </h3>
                  <span className="text-lg font-bold text-orange-600">
                    ৳{item.price}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  {item.description}
                </p>
                <button
                  onClick={() => addToCart(item)}
                  disabled={!item.available}
                  className={`w-full py-3 rounded-xl font-semibold transition-all shadow-md ${ 
                    item.available
                      ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700 hover:shadow-lg transform hover:scale-105"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {item.available ? "🛒 Add to Cart" : "Unavailable"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart Sidebar */}
        {showCart && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-20">
            <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Your Cart</h2>
                  <button
                    onClick={() => setShowCart(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                {cart.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    Your cart is empty
                  </p>
                ) : (
                  <>
                    <div className="space-y-4 mb-6">
                      {cart.map((item) => (
                        <div
                          key={item._id}
                          className="flex items-center gap-4 border-b pb-4"
                        >
                          <div className="flex-1">
                            <h3 className="font-semibold">{item.name}</h3>
                            <p className="text-orange-600">৳{item.price}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item._id, -1)}
                              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300"
                            >
                              -
                            </button>
                            <span className="w-8 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item._id, 1)}
                              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t pt-4 mb-6">
                      <div className="flex justify-between text-xl font-bold">
                        <span>Total:</span>
                        <span className="text-orange-600">
                          ৳{getTotalAmount()}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <button
                        onClick={placeOrder}
                        className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white py-4 rounded-xl font-semibold hover:from-amber-600 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                      >
                        🍽️ Place Order
                      </button>
                      <button
                        onClick={generatePDF}
                        className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl"
                      >
                        📄 Download Bill (PDF)
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
