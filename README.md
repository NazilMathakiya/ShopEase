# 🛍️ ShopEase – Full-Stack E-Commerce Platform

ShopEase is a modern full-stack e-commerce web application built using Next.js, TypeScript, MongoDB, and Tailwind CSS. It provides a complete online shopping experience with secure authentication, product browsing, cart and wishlist management, checkout, order tracking, reviews, and an admin dashboard.

**Live Website:** [https://shopease-nazil.vercel.app/](https://shopease-nazil.vercel.app/)

**GitHub Repository:** [https://github.com/NazilMathakiya/ShopEase](https://github.com/NazilMathakiya/ShopEase)

---

## ✨ Features

### 🛒 Customer Features

- **User Authentication:** Register and log in using email and password.
- **Google Authentication:** Sign in using a Google account.
- **Product Browsing:** Browse products with search, category, and subcategory filters.
- **Product Details:** View product information, images, prices, stock, and related products.
- **Shopping Cart:** Add products, update quantities, and remove items.
- **Cart Synchronization:** Synchronize guest cart items with the authenticated user's cart.
- **Wishlist:** Add and remove favorite products.
- **Checkout:** Place orders using Cash on Delivery (COD).
- **My Orders:** View order history and track order status.
- **Order Cancellation:** Cancel eligible orders.
- **Product Reviews:** Submit ratings and feedback for delivered orders within the permitted review period.
- **Return Requests:** Request returns for eligible delivered orders.
- **Profile Management:** View and update personal information and shipping details.
- **Password Management:** Change the account password securely.

### ⚙️ Admin Features

- **Admin Dashboard:** View important store statistics.
- **Product Management:** Add, edit, deactivate, and delete products.
- **Order Management:** View and manage customer orders.
- **Order Status Management:** Update order statuses according to the order workflow.
- **Review Management:** View and manage customer reviews.
- **Return Management:** View and manage customer return requests.
- **Revenue Management:** Monitor revenue generated from delivered orders and account for refunds.
  

## 📸 Screenshots

### Admin Home page
![Admin Home Page](./screenshots/admin_home.png)


### Admin Products Page
![Admin Product Page](./screenshots/admin_product.png)


### Admin Revenue Page
![Admin Revenue Page](./screenshots/admin_revenue.png)


### User Home Page
![User Home Page](./screenshots/user_home.png)


### User Product Page
![User Product Page](./screenshots/user_product.png)


### User Cart Page
![User Cart Page](./screenshots/user_cart.png)


### User Wishlist Page
![User Wishlist Page](./screenshots/user_wishlist.png)


### User MyOrder Page
![User MyOrder Page](./screenshots/user_myorder.png)



### 🔐 Security and Validation

- Role-based access control (`USER` and `ADMIN`).
- Protected admin pages and API endpoints.
- Secure password hashing using bcrypt.
- Server-side authorization checks.
- Input validation using Zod.
- Authentication-protected customer operations.
- Environment variables for sensitive configuration.

---

## 🧰 Technology Stack

| Technology      | Purpose                       |
| --------------- | ----------------------------- |
| Next.js         | Full-stack React framework    |
| React           | User interface                |
| TypeScript      | Type safety                   |
| Tailwind CSS    | Styling and responsive design |
| MongoDB         | Database                      |
| Mongoose        | MongoDB object modeling       |
| NextAuth.js     | Authentication                |
| Zustand         | Client-side state management  |
| Zod             | Schema validation             |
| React Hook Form | Form management               |
| bcryptjs        | Password hashing              |
| Vercel          | Deployment                    |

---

## 🚀 Getting Started

Follow these instructions to run ShopEase locally.

### 1. Clone the Repository

```bash
git clone https://github.com/NazilMathakiya/ShopEase.git
```

### 2. Navigate to the Project Directory

```bash
cd ShopEase
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

Copy the variables from `.env.example`:

```env
MONGODB_URI=your_mongodb_connection_string

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Replace the placeholder values with your own configuration.

- `MONGODB_URI`: MongoDB Atlas connection string.
- `NEXTAUTH_URL`: Application URL.
- `NEXTAUTH_SECRET`: Secret used by NextAuth.js.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: Google OAuth credentials.

Google OAuth credentials are needed if you want to use Google sign-in locally.

**Important:** Never commit `.env.local` or expose database credentials and authentication secrets publicly.

### 5. Seed Sample Products

Run the following command to insert sample products into MongoDB:

```bash
npm run seed
```

The seed script checks existing products to avoid unnecessary duplicate insertions.

### 6. Start the Development Server

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

---

## 📜 Available Scripts

| Command         | Description                         |
| --------------- | ----------------------------------- |
| `npm run dev`   | Start the development server        |
| `npm run build` | Create a production build           |
| `npm run start` | Start the production server         |
| `npm run lint`  | Run ESLint                          |
| `npm run seed`  | Insert sample products into MongoDB |

---

## 👥 User Roles and Access Control

ShopEase supports two user roles:

### USER

- Browse and search products.
- Manage shopping cart and wishlist.
- Place orders.
- View order history.
- Cancel eligible orders.
- Submit product reviews after delivery.
- Request eligible returns.
- Manage profile information.

### ADMIN

- Access the admin dashboard.
- Manage products.
- Manage customer orders.
- Update order statuses.
- Manage customer reviews.
- Manage return requests.
- Monitor store revenue.

Newly registered accounts receive the `USER` role by default.

Admin access is assigned and controlled through the database. Users cannot promote themselves to administrators through the website.

---

## 📦 Order Status Workflow

The application supports order status management through the following workflow:

| Current Status | Available Next Status          |
| -------------- | ------------------------------ |
| PENDING        | CONFIRMED, REJECTED, CANCELLED |
| CONFIRMED      | SHIPPED                        |
| SHIPPED        | DELIVERED                      |
| DELIVERED      | Eligible return workflow       |

Customers can cancel eligible orders. Return requests are handled separately through the return management workflow.

---

## 💰 Revenue Management

ShopEase maintains revenue information based on order completion and refunds.

- Revenue is counted when an order reaches the **DELIVERED** status.
- Pending, rejected, and cancelled orders are not counted as completed sales.
- Refunds reduce the net revenue.
- The admin dashboard provides revenue information for store monitoring.

---

## 🧠 State Management

ShopEase uses **Zustand** for client-side state management.

### Why Zustand?

Zustand provides a lightweight way to manage shared client-side application state without requiring unnecessary component wrappers.

### What is managed using Zustand?

- Shopping cart state.
- Wishlist state.
- Guest cart persistence and synchronization.

### Why not use Zustand for everything?

Not all application data needs global state.

- Local UI interactions, such as modal visibility and temporary form values, remain in component-level state.
- Product and order information comes from the backend database.
- Zustand is used for shared client-side state that needs to be accessed across components.

### Why is a Provider not required?

Zustand stores can be accessed directly through their hooks. Unlike React Context-based state management, a Provider wrapper is not required for the store.

---

## 🔒 Security

- Passwords are hashed before being stored in MongoDB.
- Authentication is handled using NextAuth.js.
- Server-side role checks protect admin operations.
- Normal users cannot access protected admin functionality.
- Input data is validated before processing.
- Sensitive environment variables are not stored in frontend code.

---

## 🌐 Deployment

ShopEase is deployed using **Vercel**.

- **Live Application:** [https://shopease-nazil.vercel.app/](https://shopease-nazil.vercel.app/)
- **Database:** MongoDB Atlas
- **Repository:** [https://github.com/NazilMathakiya/ShopEase](https://github.com/NazilMathakiya/ShopEase)

The deployed application uses environment variables configured in Vercel for database connectivity and authentication.

---

## 🧪 Admin Test Credentials

The following test account is provided for evaluating the admin functionality.

| Field    | Details              |
| -------- | -------------------- |
| Email    | `admin@shopease.com` |
| Password | admin\@123           |
| Role     | `ADMIN`              |

**Note:** This is a separate test account created for project evaluation, not personal account credentials.


⭐ Thank you for exploring ShopEase!
