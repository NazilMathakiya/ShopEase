# 🛍️ ShopEase

### A Modern Full-Stack E-Commerce Platform

ShopEase is a full-stack e-commerce web application built with **Next.js, TypeScript, MongoDB, and Tailwind CSS**. It provides a complete online shopping experience with product management, authentication, cart and wishlist functionality, order processing, reviews, and an admin dashboard.

---

## ✨ Features

### 🛒 Customer Features

- **User Authentication:** Register and log in securely.
- **Product Browsing:** Explore products with search, category and brand filters.
- **Product Details:** View product information, pricing, images, and reviews.
- **Shopping Cart:** Add, remove, and manage product quantities.
- **Cart Synchronization:** Maintain guest cart data and synchronize it with the user's account after login.
- **Wishlist:** Save and manage favorite products.
- **Checkout:** Place orders with shipping information and Cash on Delivery.
- **My Orders:** View order history and track order status.
- **Order Cancellation:** Cancel eligible orders.
- **Product Reviews:** Submit ratings and comments after an order is delivered.
- **Profile Management:** Users can view and update their personal information, including name, phone number, and shipping address details.
- **Automatic Profile Prefilling:** Missing profile details are automatically prefilled using the shipping address from the user's most recent order.
- **Password Management:** Users can securely change their account password by verifying their current password.

### ⚙️ Admin Features

- **Admin Dashboard:** Access the administration panel.
- **Product Management:** Add, update, and delete products.
- **Order Management:** View customer orders and manage order statuses.
- **Review Management:** View and delete customer reviews.
- **Revenue Management:** Track revenue generated from completed orders.

### 🔐 Security and Validation

- Role-based access control for users and administrators.
- Protected admin routes and API endpoints.
- Server-side input validation.
- Authentication-protected customer operations.
- Form validation and error messages.

---

## 🧰 Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive UI |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| NextAuth.js | Authentication |
| Zustand | Client-side state management |
| React | User interface |
| Node.js | Runtime environment |

---

## 📁 Project Structure

```text
ShopEase/
├── public/
├── scripts/
│   └── seed-products.ts
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── api/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── login/
│   │   ├── orders/
│   │   ├── products/
│   │   ├── register/
│   │   └── wishlist/
│   ├── components/
│   ├── lib/
│   ├── models/
│   ├── store/
│   └── types/
├── .env.example
├── package.json
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run ShopEase locally.

### 1. Clone the Repository

```bash
git clone https://github.com/NazilMathakiya/ShopEase.git
```

### 2. Navigate to the Project

```bash
cd ShopEase
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add the following variables:

```env
MONGODB_URI=your_mongodb_connection_string

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Replace the placeholder values with your actual configuration.

### 5. Seed Products

To insert sample products into the database, run:

```bash
npm run seed
```

### 6. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed sample products |

---

## 👤 User Roles

ShopEase supports two roles:

- **USER:** Can browse products, manage cart and wishlist, place orders, cancel eligible orders, and submit reviews after delivery.
- **ADMIN:** Can manage products, orders, reviews, and revenue through the admin panel.

Newly registered users receive the default user role. Administrator access is controlled through the user's role in the database.

---

## 📦 Order Management

The application supports the following order status workflow:

| Current Status | Available Next Status |
|---|---|
| PENDING / PLACED | CONFIRMED, REJECTED, CANCELLED |
| CONFIRMED | SHIPPED |
| SHIPPED | DELIVERED |
| DELIVERED | Return workflow, where applicable |

Customers can cancel eligible orders and request returns according to the implemented order workflow.

---

## 💰 Revenue Management

- Revenue entries are generated when an order is successfully placed.
- Revenue records are associated with their respective orders.
- The admin panel provides revenue information for monitoring sales.

---

## 🧠 State Management

ShopEase uses **Zustand** for client-side state management.

It manages important application state such as:

- Shopping cart
- Wishlist
- Cart synchronization between guest and authenticated users

Guest cart data is maintained locally. After login, guest cart items are synchronized with the user's database cart.

---

## 🔒 Access Control

- Customer features require user authentication where necessary.
- Admin pages and administrative API operations require administrator authorization.
- Users cannot access administrative operations through normal customer permissions.
- Sensitive configuration values are stored in environment variables.

---

## 🌐 Deployment

**Live Application:** https://shopease-nazil.vercel.app

---

## 👨‍💻 Developer

**Project:** ShopEase  
**GitHub Repository:** https://github.com/NazilMathakiya/ShopEase

---

⭐ If you find this project interesting, feel free to explore the repository!
