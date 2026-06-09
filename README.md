# E-Commerce API

Node.js + Express + MongoDB backend project

---

## Setup

```bash
npm install
```

## Environment (.env)

```
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_secret
PORT=5000
```

---

## Run Project

```bash
npm run dev
```

Server:
```
http://localhost:5000
```

---

## Features

- User Register / Login
- Products CRUD
- Cart System
- Orders System
- JWT Authentication

---

## API Routes

### Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

### Products
- GET /api/products
- POST /api/products
- PUT /api/products/:id
- DELETE /api/products/:id

### Cart
- GET /api/cart
- POST /api/cart
- DELETE /api/cart/:itemId

### Orders
- POST /api/orders
- GET /api/orders/my

---

## Token Use

```
Authorization: Bearer <token>
```

---

## Test Users

Admin:
```
admin@shop.com / admin123
```

User:
```
user@test.com / test123
```