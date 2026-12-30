# Ecommerce Pro

A full-stack E-Commerce Web Application built with the MERN Stack.

## About the Project

Ecommerce Pro is an e-commerce application where customers can browse products, manage their shopping cart, place orders, and submit product reviews. Administrators can manage products and customer orders.

## Features

### User Features
- User Registration and Login
- Secure Authentication
- Product Browsing
- Product Search
- Shopping Cart Management
- Address Management
- Order Placement
- Order History
- Product Rating and Reviews

### Admin Features
- Admin Dashboard
- Product Management
- Order Management
- Order Status Management
- Customer Order Details

## Technologies Used

### Frontend
- React
- Vite
- Redux Toolkit
- React Router
- Tailwind CSS
- Axios
- Shadcn UI

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Bcrypt.js
- Cloudinary
- Multer

## Project Structure

```text
ecommerce-pro/
├── client/
│   ├── src/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── helpers/
│   └── package.json
│
└── README.md
```

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/mdnahidbhuyaan/ecommerce-pro.git
```

### 2. Frontend Setup

```bash
cd ecommerce-pro/client
npm install
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd ecommerce-pro/server
npm install
npm run dev
```

## Environment Variables

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
TOKEN_SECRET_KEY=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

For production deployment, configure the required environment variables in your hosting platform.

Never commit secret keys or `.env` files to GitHub.

## Project Status

Development and deployment preparation in progress.

## Author

**MD. NAHID BUIYAN**

GitHub: https://github.com/mdnahidbhuyaan

