"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CustomerLogin() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    tableNumber: "",
  });
  const [bookedTables, setBookedTables] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const totalTables = 20; // Total number of tables in restaurant

  useEffect(() => {
    fetchBookedTables();
  }, []);

  const fetchBookedTables = async () => {
    try {
      const res = await fetch("/api/tables");
      const data = await res.json();
      setBookedTables(data.bookedTables || []);
    } catch (error) {
      console.error("Failed to fetch booked tables:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if selected table is booked
    if (bookedTables.includes(parseInt(formData.tableNumber))) {
      alert("This table is currently occupied. Please select another table.");
      return;
    }
    
    if (formData.name && formData.phoneNumber && formData.tableNumber) {
      try {
        const res = await fetch("/api/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        
        const data = await res.json();
        
        if (res.ok) {
          // Store customer info in session storage
          sessionStorage.setItem("customerInfo", JSON.stringify({
            ...formData,
            customerId: data.customer._id,
            hasPendingOrder: data.hasPendingOrder,
            orderId: data.orderId,
          }));
          router.push("/customer/menu");
        }
      } catch (error) {
        console.error("Login error:", error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8 border-2 border-amber-100">
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
              <span className="text-white text-3xl font-bold">A&A</span>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent mb-2">
              Welcome Guest
            </h1>
            <p className="text-gray-600 text-lg">Adda and Aroma</p>
            <p className="text-amber-700 mt-2">Enter your details to get started</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Name
              </label>
              <input
                type="text"
                id="name"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                required
                value={formData.phoneNumber}
                onChange={(e) =>
                  setFormData({ ...formData, phoneNumber: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Table
                <span className="ml-2 text-xs text-gray-500">
                  ({totalTables - bookedTables.length} available)
                </span>
              </label>
              
              {loading ? (
                <div className="text-center py-8 text-gray-500">
                  Loading tables...
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-5 gap-3 mb-4">
                    {Array.from({ length: totalTables }, (_, i) => i + 1).map((table) => {
                      const isBooked = bookedTables.includes(table);
                      const isSelected = formData.tableNumber === String(table);
                      
                      return (
                        <button
                          key={table}
                          type="button"
                          onClick={() => {
                            if (!isBooked) {
                              setFormData({ ...formData, tableNumber: String(table) });
                            }
                          }}
                          disabled={isBooked}
                          className={`py-4 rounded-lg font-semibold transition-all relative ${
                            isBooked
                              ? "bg-red-100 text-red-400 cursor-not-allowed"
                              : isSelected
                              ? "bg-orange-600 text-white shadow-lg scale-105"
                              : "bg-green-100 text-green-700 hover:bg-green-200 hover:scale-105"
                          }`}
                          title={isBooked ? "Table is occupied" : "Available"}
                        >
                          {table}
                          {isBooked && (
                            <span className="absolute top-1 right-1 text-xs">🔒</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  
                  {/* Legend */}
                  <div className="flex gap-4 text-xs text-gray-600 justify-center">
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-green-100 rounded"></div>
                      <span>Available</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-red-100 rounded"></div>
                      <span>Occupied</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-orange-600 rounded"></div>
                      <span>Selected</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white py-4 rounded-xl font-semibold hover:from-amber-600 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Continue to Menu →
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => router.push("/")}
              className="text-amber-700 hover:text-amber-900 text-sm font-medium"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
