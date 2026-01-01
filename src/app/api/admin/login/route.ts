import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { username, password } = body;

    console.log("Login attempt for username:", username);
    console.log("Request body keys:", Object.keys(body));

    if (!username || !password) {
      console.log("Missing username or password");
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const admin = await Admin.findOne({ username: username.trim() });
    if (!admin) {
      console.log("Admin not found for username:", username);
      return NextResponse.json(
        { error: "Invalid credentials. Please ensure the database is seeded with 'npm run seed'" },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, admin.password);
    if (!isValid) {
      console.log("Invalid password for username:", username);
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      process.env.JWT_SECRET || "default-secret",
      { expiresIn: "24h" }
    );

    console.log("Login successful for username:", username);
    return NextResponse.json({ token, username: admin.username });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
