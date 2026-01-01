import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Order from "@/models/Order";

export async function GET() {
  try {
    await connectDB();

    // Get all orders that are not delivered (active orders)
    const activeOrders = await Order.find({
      status: { $ne: "delivered" },
    }).select("tableNumber");

    // Extract booked table numbers
    const bookedTables = activeOrders.map((order) => order.tableNumber);

    // Return unique booked tables
    const uniqueBookedTables = [...new Set(bookedTables)];

    return NextResponse.json({
      bookedTables: uniqueBookedTables,
    });
  } catch (error) {
    console.error("Error fetching tables:", error);
    return NextResponse.json(
      { error: "Failed to fetch tables" },
      { status: 500 }
    );
  }
}
