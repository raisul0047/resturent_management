import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";
import Order from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { name, phoneNumber, tableNumber } = await req.json();

    // Find existing customer with same name and phone
    let customer = await Customer.findOne({ name, phoneNumber });

    if (customer) {
      // Check if they have a pending order
      if (customer.currentOrderId) {
        const order = await Order.findById(customer.currentOrderId);
        if (order && order.status !== 'delivered') {
          // Return existing customer with pending order
          return NextResponse.json({
            customer,
            hasPendingOrder: true,
            orderId: customer.currentOrderId,
          });
        } else {
          // Order was delivered, clear current order
          customer.currentOrderId = undefined;
          customer.tableNumber = tableNumber; // Update table number
          customer.updatedAt = new Date();
          await customer.save();
        }
      } else {
        // Update table number for returning customer
        customer.tableNumber = tableNumber;
        customer.updatedAt = new Date();
        await customer.save();
      }
    } else {
      // Create new customer
      customer = await Customer.create({
        name,
        phoneNumber,
        tableNumber,
      });
    }

    return NextResponse.json({ 
      customer,
      hasPendingOrder: false,
    });
  } catch (error) {
    console.error("Customer login error:", error);
    return NextResponse.json(
      { error: "Failed to login customer" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const name = searchParams.get('name');
    const phoneNumber = searchParams.get('phoneNumber');

    if (!name || !phoneNumber) {
      return NextResponse.json(
        { error: "Name and phone number required" },
        { status: 400 }
      );
    }

    const customer = await Customer.findOne({ name, phoneNumber })
      .populate('currentOrderId')
      .populate('orderHistory');

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(customer);
  } catch (error) {
    console.error("Get customer error:", error);
    return NextResponse.json(
      { error: "Failed to get customer" },
      { status: 500 }
    );
  }
}
