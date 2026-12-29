<div align="center">

# 🎨 Debi Paints — MERN Paint Shop E-commerce

**A full-stack online store for a local paint shop, with color + size variants, a bulk-quantity picker, order management and email notifications.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20Site-4f46e5?style=for-the-badge)](https://mern-paint-shop.vercel.app/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Rupam%20Ghosh-0a66c2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/rupam-ghosh-7293a5279/)

![React](https://img.shields.io/badge/React-20232a?logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0f172a?logo=tailwindcss&logoColor=38bdf8)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47a248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white)

</div>

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [Live Demo](#-live-demo)
- [Screenshots](#-screenshots)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Security Highlights](#-security-highlights)
- [Deployment](#-deployment)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 📖 About the Project

Debi Paints is a MERN-stack e-commerce website built for a real local paint shop. Customers can browse paints, pick a color and size, add several sizes in one go, and place an order with **Cash on Delivery**. The shop owner gets an admin panel to manage products and orders.

Paint is sold in many colors and many sizes (for example 250ml, 500ml, 1L), and each combination has its own price and stock. The project is built around that real-world need:

- A product has **variants** (color + size), each with its own price and stock.
- On the product page a customer picks one color and then sets the quantity of **every size on a single screen**, instead of searching again and again.
- The server decides prices and stock, never the browser.

## 🌐 Live Demo

| | Link |
|---|---|
| 🛍️ **Website** | https://mern-paint-shop.vercel.app/ |

> **Note:** The API runs on a free hosting plan that sleeps when nobody uses it. The very first request after a quiet period can take up to a minute while the server wakes up. After that it is fast.

The admin panel is not public. To try it, run the project locally and create your own admin (see [Getting Started](#-getting-started)).

## 📸 Screenshots

| Home | Product Details |
|:---:|:---:|
| ![Home page](docs/screenshots/home.png) | ![Product details](docs/screenshots/product-details.png) |

| Admin: Orders | Mobile View |
|:---:|:---:|
| ![Admin orders](docs/screenshots/admin-orders.png) | ![Mobile view](docs/screenshots/mobile.png) |

## ✨ Features

### 🛒 For customers
- Register, login and logout with **JWT authentication**
- **Forgot / reset password** through an email link (the link expires in 15 minutes)
- Search products by name, filter by category, and a "Latest products" row
- **Product details page** with an image slider and thumbnails
- **Color picker + size table**: choose a color, then set a different quantity for each size and add everything to the cart at once
- Cart saved in the browser, so it survives a page refresh
- Checkout with a delivery address and **Cash on Delivery**
- **My Orders** page with items, color, size, quantity, total and live status
- Order confirmation email, plus emails when an order is **delivered** or **cancelled**

### 🧑‍💼 For the admin
- Role-based access: only admins can open the admin pages and call admin APIs
- Add, edit and delete products
- Upload **up to 6 images** per product and choose the cover image
- Add many variants per product (color, size, price, stock)
- **All Orders** page showing the customer, delivery address, every item (color, size, quantity, price) and the total
- Change the order status: `Pending → Processing → Shipped → Delivered / Cancelled`

### ⚙️ Behind the scenes
- Prices and stock are always read from the database, never trusted from the browser
- **Atomic stock reservation:** the stock check and the decrement happen in one database operation, so two buyers cannot take the last item
- Stock is given back automatically when an order is cancelled or fails to save
- Mobile-first, responsive UI built with Tailwind CSS
- Product images are stored on Cloudinary, so they survive server restarts

## 🧰 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React, Vite, React Router, Axios, Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas with Mongoose |
| **Auth & Security** | JSON Web Tokens, bcryptjs, role-based middleware |
| **File upload** | Multer (memory storage) + Cloudinary |
| **Email** | Nodemailer (Gmail SMTP) |
| **Hosting** | Vercel (frontend), Render (API), MongoDB Atlas, Cloudinary |

## 🏗️ Architecture

```mermaid
flowchart LR
    A["React + Tailwind<br/>(Vercel)"] -->|"REST API + JWT"| B["Express API<br/>(Render)"]
    B --> C[("MongoDB Atlas")]
    B --> D["Cloudinary<br/>(product images)"]
    B --> E["Gmail SMTP<br/>(order and reset emails)"]
```

## 📁 Project Structure

```
mern-paint-shop/
├── Backend/
│   ├── config/            # database connection, Cloudinary setup
│   ├── controllers/       # auth, product and order logic
│   ├── middleware/        # JWT protect, adminOnly, file upload
│   ├── models/            # User, Product (with variants), Order
│   ├── routes/            # auth, products, orders, upload
│   ├── utils/             # email sending and email templates
│   ├── createAdmin.js     # script to give a user the admin role
│   └── server.js
└── frontend/
    └── src/
        ├── components/    # Navbar, Footer, ProductCard, route guards
        ├── context/       # AuthContext, CartContext
        ├── pages/         # Home, ProductDetails, Cart, Orders, Admin...
        ├── services/      # Axios instance
        └── config.js      # shop details (from environment variables)
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A free [Cloudinary](https://cloudinary.com/) account
- A Gmail account with an [App Password](https://support.google.com/accounts/answer/185833) (for emails)

### 1. Clone the repository

```bash
git clone https://github.com/codebyrupam/mern-paint-shop.git
cd mern-paint-shop
```

### 2. Set up the Backend

```bash
cd Backend
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
```

Open `Backend/.env` and fill in your own values (see [Environment Variables](#-environment-variables)), then start the server:

```bash
npm run dev
```

The API runs on `http://localhost:5000`.

### 3. Set up the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The site runs on `http://localhost:5173`. It talks to `http://localhost:5000/api` automatically.

### 4. Create an admin user

1. Register a normal account on the website.
2. Give that account the admin role:

```bash
cd Backend
node createAdmin.js your-email@example.com
```

3. Log out and log in again. The **Admin** and **All Orders** links will appear in the navbar.

## 🔐 Environment Variables

### Backend (`Backend/.env`)

| Variable | Description |
|---|---|
| `PORT` | Server port (optional, default `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | A long random string used to sign tokens |
| `EMAIL_USER` | Gmail address used to send emails |
| `EMAIL_PASS` | Gmail App Password |
| `CLIENT_URL` | Frontend URL, used in password reset links |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Frontend (`frontend/.env`, all optional locally)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend URL ending in `/api` (default: `http://localhost:5000/api`) |
| `VITE_SHOP_NAME` | Shop name shown on the site |
| `VITE_SHOP_OWNER` | Owner name shown in the footer |
| `VITE_SHOP_PHONE` | Phone number shown in the footer |
| `VITE_SHOP_WHATSAPP` | WhatsApp number with country code, no `+` or spaces |
| `VITE_SHOP_ADDRESS` | Shop address shown in the footer |

> Never commit your `.env` files. They are already listed in `.gitignore`.

## 📡 API Reference

Base URL: `/api`

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create an account |
| POST | `/auth/login` | Public | Log in and get a token |
| GET | `/auth/profile` | Logged in | Get the current user |
| POST | `/auth/forgot-password` | Public | Email a password reset link |
| PUT | `/auth/reset-password/:token` | Public | Set a new password |

### Products

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/products?search=` | Public | List products, optionally filtered by name |
| GET | `/products/:id` | Public | Get one product with its variants |
| POST | `/products` | Admin | Create a product |
| PUT | `/products/:id` | Admin | Update a product |
| DELETE | `/products/:id` | Admin | Delete a product |
| POST | `/upload` | Admin | Upload up to 6 images to Cloudinary |

### Orders

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/orders` | Logged in | Place an order |
| GET | `/orders/my` | Logged in | List my orders |
| GET | `/orders` | Admin | List all orders |
| PUT | `/orders/:id/status` | Admin | Change the order status |

## 🛡️ Security Highlights

- Passwords are hashed with **bcrypt**
- Protected routes use **JWT**, and admin routes also check the user's role
- Prices and stock are validated **on the server**, so a customer cannot change a price from the browser
- Password reset tokens are stored **hashed** and expire after 15 minutes
- The forgot-password response is the same whether or not the email exists, so accounts cannot be guessed
- Customer text is escaped before it goes into emails
- Uploads accept images only, with a size limit
- All secrets live in environment variables, not in the code

## ☁️ Deployment

| Part | Platform |
|---|---|
| Frontend | Vercel (Root Directory `frontend`, a `vercel.json` rewrite for client-side routing) |
| Backend | Render (Root Directory `Backend`, start command `node server.js`) |
| Database | MongoDB Atlas |
| Images | Cloudinary |

## 🗺️ Roadmap

- [ ] Online payment (UPI / cards)
- [ ] Customer reviews and ratings
- [ ] Discount prices and coupon codes
- [ ] Order tracking page for customers
- [ ] Low-stock alerts for the admin

## 👤 Author

**Rupam Ghosh**

- LinkedIn: [rupam-ghosh](https://www.linkedin.com/in/rupam-ghosh-7293a5279/)
- GitHub: [@codebyrupam](https://github.com/codebyrupam)

If you like this project, please give it a ⭐ on GitHub.
