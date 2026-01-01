import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../src/models/Admin";
import MenuItem from "../src/models/MenuItem";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/restaurant-management";

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Create default admin
    const existingAdmin = await Admin.findOne({ username: "admin" });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await Admin.create({
        username: "admin",
        password: hashedPassword,
      });
      console.log("✓ Admin user created (username: admin, password: admin123)");
    } else {
      console.log("✓ Admin user already exists");
    }

    // Create sample menu items
    const existingItems = await MenuItem.countDocuments();
    if (existingItems === 0) {
      const sampleItems = [
        {
          name: "Margherita Pizza",
          description: "Classic pizza with tomato sauce, mozzarella, and basil",
          price: 450,
          image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400",
          category: "Pizza",
          available: true,
        },
        {
          name: "Chicken Burger",
          description: "Juicy chicken patty with lettuce, tomato, and special sauce",
          price: 350,
          image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
          category: "Burgers",
          available: true,
        },
        {
          name: "Caesar Salad",
          description: "Fresh romaine lettuce with Caesar dressing and croutons",
          price: 280,
          image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400",
          category: "Salads",
          available: true,
        },
        {
          name: "Spaghetti Carbonara",
          description: "Creamy pasta with bacon, egg, and parmesan",
          price: 480,
          image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400",
          category: "Pasta",
          available: true,
        },
        {
          name: "Chocolate Cake",
          description: "Rich chocolate layer cake with frosting",
          price: 250,
          image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400",
          category: "Desserts",
          available: true,
        },
      ];

      await MenuItem.insertMany(sampleItems);
      console.log("✓ Sample menu items created");
    } else {
      console.log("✓ Menu items already exist");
    }

    console.log("\n✓ Database seeded successfully!");
    console.log("\nYou can now login with:");
    console.log("  Username: admin");
    console.log("  Password: admin123");
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
