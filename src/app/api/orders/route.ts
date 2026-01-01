import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Order from "@/models/Order";
import Customer from "@/models/Customer";

export async function GET() {
  try {
    await connectDB();
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .populate("items.menuItem");
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const data = await req.json();
    
    // Check if table is already booked (has an active order)
    const existingOrder = await Order.findOne({
      tableNumber: data.tableNumber,
      status: { $ne: "delivered" },
    });
    
    if (existingOrder) {
      return NextResponse.json(
        { error: "This table is currently occupied. Please select another table." },
        { status: 400 }
      );
    }
    
    const order = await Order.create(data);
    
    // Update customer with this order
    if (data.customerId) {
      await Customer.findByIdAndUpdate(data.customerId, {
        currentOrderId: order._id,
        $push: { orderHistory: order._id },
        updatedAt: new Date(),
      });
    }
    
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
