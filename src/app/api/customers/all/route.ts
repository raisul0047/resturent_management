import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";

export async function GET() {
  try {
    await connectDB();
    const customers = await Customer.find({})
      .sort({ updatedAt: -1 })
      .populate('currentOrderId')
      .populate('orderHistory');
    
    return NextResponse.json(customers);
  } catch (error) {
    console.error("Get all customers error:", error);
    return NextResponse.json(
      { error: "Failed to get customers" },
      { status: 500 }
    );
  }
}
