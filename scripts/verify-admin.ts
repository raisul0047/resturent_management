import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../src/models/Admin";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/restaurant-management";

async function verifyAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    const admin = await Admin.findOne({ username: "admin" });
    
    if (!admin) {
      console.log("❌ Admin user not found!");
      process.exit(1);
    }

    console.log("✓ Admin user found:");
    console.log("  Username:", admin.username);
    console.log("  Password hash:", admin.password);
    
    // Test password
    const testPassword = "admin123";
    const isValid = await bcrypt.compare(testPassword, admin.password);
    
    console.log("\nPassword verification:");
    console.log("  Testing password:", testPassword);
    console.log("  Result:", isValid ? "✓ VALID" : "❌ INVALID");
    
    if (!isValid) {
      console.log("\n🔧 Fixing admin password...");
      const hashedPassword = await bcrypt.hash("admin123", 10);
      admin.password = hashedPassword;
      await admin.save();
      console.log("✓ Password updated successfully!");
    }
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

verifyAdmin();
