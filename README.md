# Restaurant Management System

A comprehensive restaurant management system built with Next.js, TypeScript, and MongoDB. Features separate interfaces for customers and administrators.

## Features

### Customer Interface
- **No Authentication Required**: Easy access for customers
- **Table Selection**: Choose from preset table numbers (1-5)
- **Menu Browsing**: View food items with images, descriptions, and prices
- **Shopping Cart**: Add/remove items with quantity management
- **Order Placement**: Submit orders directly to the kitchen
- **Order Tracking**: View estimated delivery time set by admin
- **PDF Bill Generation**: Download order receipts

### Admin Dashboard
- **Secure Authentication**: Username and password login
- **Order Management**: 
  - View all customer orders in real-time
  - Update order status (Pending → Preparing → Ready → Delivered)
  - Set estimated delivery times
- **Menu Management**:
  - Add new menu items with images and pricing
  - Update item availability
  - View all menu items
- **Real-time Updates**: See new orders as they come in

## Tech Stack

- **Frontend**: Next.js 14+ with App Router, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT for admin authentication
- **Notifications**: React Hot Toast
- **PDF Generation**: jsPDF

## Prerequisites

Before running this project, make sure you have:

- **Node.js** (v18 or higher)
- **MongoDB** (local installation or MongoDB Atlas account)
- **npm** or **yarn**

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Setup environment variables**:
   The `.env.local` file already exists with default values. Update if needed:
   ```env
   # MongoDB Connection
   MONGODB_URI=mongodb://localhost:27017/restaurant-management
   # Or use MongoDB Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/restaurant-management

   # JWT Secret for Admin Authentication
   JWT_SECRET=your-secret-key-change-this-in-production

   # NextAuth Secret
   NEXTAUTH_SECRET=your-nextauth-secret-change-this
   NEXTAUTH_URL=http://localhost:3000
   ```

3. **Start MongoDB** (if using local MongoDB):
   ```bash
   mongod
   ```

4. **Seed the database**:
   ```bash
   npm run seed
   ```
   This will create:
   - Default admin user (username: `admin`, password: `admin123`)
   - Sample menu items with images

5. **Run the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### For Customers

1. Click on **"Customer"** on the home page
2. Enter your name, phone number, and select a table
3. Browse the menu and add items to your cart
4. Review your cart and click **"Place Order"**
5. View estimated delivery time
6. Download your bill as PDF

### For Administrators

1. Click on **"Admin"** on the home page
2. Login with credentials:
   - **Username**: `admin`
   - **Password**: `admin123`
3. View and manage incoming orders
4. Update order status and estimated delivery times
5. Add new menu items or manage existing ones

## Project Structure

```
restaurant-management-system/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx          # Admin dashboard
│   │   │   └── login/
│   │   │       └── page.tsx          # Admin login
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   │   └── login/
│   │   │   │       └── route.ts      # Admin authentication API
│   │   │   ├── menu/
│   │   │   │   └── route.ts          # Menu items API
│   │   │   └── orders/
│   │   │       ├── [id]/
│   │   │       │   └── route.ts      # Update order API
│   │   │       └── route.ts          # Orders API
│   │   ├── customer/
│   │   │   ├── login/
│   │   │   │   └── page.tsx          # Customer login
│   │   │   └── menu/
│   │   │       └── page.tsx          # Customer menu & cart
│   │   ├── page.tsx                   # Home page
│   │   ├── layout.tsx                 # Root layout
│   │   └── globals.css                # Global styles
│   ├── lib/
│   │   └── mongodb.ts                 # MongoDB connection
│   └── models/
│       ├── Admin.ts                   # Admin model
│       ├── MenuItem.ts                # Menu item model
│       └── Order.ts                   # Order model
├── scripts/
│   └── seed.ts                        # Database seeding script
├── .env.local                         # Environment variables
├── package.json                       # Dependencies
└── README.md                          # This file
```

## API Endpoints

### Menu
- `GET /api/menu` - Get all menu items
- `POST /api/menu` - Create new menu item (admin)

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order
- `PATCH /api/orders/[id]` - Update order status/time

### Admin
- `POST /api/admin/login` - Admin authentication

## Database Models

### Admin
```typescript
{
  username: string;
  password: string;  // Hashed with bcrypt
  createdAt: Date;
}
```

### MenuItem
```typescript
{
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  available: boolean;
  createdAt: Date;
}
```

### Order
```typescript
{
  customerName: string;
  phoneNumber: string;
  tableNumber: number;
  items: [{
    menuItem: ObjectId;
    name: string;
    price: number;
    quantity: number;
  }];
  totalAmount: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered';
  estimatedTime: number;
  createdAt: Date;
  updatedAt: Date;
}
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run seed` - Seed database with initial data

## Security Notes

⚠️ **Important**: Before deploying to production:

1. Change the default admin password
2. Use strong JWT secrets in `.env.local`
3. Use HTTPS for all connections
4. Implement rate limiting on API routes
5. Add input validation and sanitization
6. Set up proper CORS policies
7. Use MongoDB Atlas with IP whitelisting

## Future Enhancements

- [ ] Real-time order notifications using WebSockets
- [ ] Payment integration (Stripe/PayPal)
- [ ] Customer order history
- [ ] Multi-restaurant support
- [ ] Advanced analytics dashboard
- [ ] Email/SMS notifications
- [ ] QR code for table ordering
- [ ] Kitchen display system
- [ ] Inventory management

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in `.env.local`
- For Atlas, verify IP whitelist and credentials

### Build Errors
- Clear `.next` folder: `rm -rf .next`
- Delete node_modules: `rm -rf node_modules`
- Reinstall dependencies: `npm install`

### Admin Login Issues
- Run seed script again: `npm run seed`
- Check JWT_SECRET is set in `.env.local`

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using Next.js and TypeScript
