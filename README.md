# Virtual Trail Room – AR Try‑On Marketplace

Virtual Trail Room is a full-stack responsive web application that combines a marketplace with a live AR try‑on experience for shirts, accessories and shoes. It includes role‑based dashboards while preserving all original business flows.

## 🚀 Tech Stack

- **Frontend:** React.js, React Router, Context API, Tailwind CSS (custom dark theme), Lucide-React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT, bcryptjs
- **Utilities:** Axios, Express Rate Limit, Helmet, CORS

## ✨ Key Features

- **Role-Based Access:** 4 distinct roles: Buyer, Individual Seller, Dealer, and Admin.
- **Product Management:** CRUD operations for sellers/dealers with business rules (Individual Sellers can only list used items, Dealers only new).
- **Advanced Search & Filtering:** Search by title, brand, or category; filter by price, gender, condition, and more.
- **Shopping Cart & Checkout:** Full cart management and mock payment simulation.
- **Order Tracking:** Track orders from pending to delivered.
- **Role-Based Dashboards:** Custom panels for each user role with relevant stats and actions.
- **AR Trial Room:** Try clothing/accessories/shoes using MediaPipe Pose & Face Mesh.
- **Sustainability Focus:** Eco-impact tracking and green messaging throughout the UI.
- **Admin Moderation:** Admins can verify sellers, moderate products, and monitor all transactions.

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16+)
- MongoDB (Local or Atlas)

### 1. Clone the repository
```bash
git clone https://github.com/your-repo/virtual-trial-room.git
cd virtual-trial-room
```

### 2. Backend Setup
```bash
cd server
npm install
```
Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/virtual_trial_room
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```
Seed the database:
```bash
node seed/seeder.js
```
Start the server:
```bash
npm run dev # or node index.js
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The app will be available at `http://localhost:5173`.

## 👥 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@virtualtrialroom.com | password123 |
| Seller | seller@virtualtrialroom.com | password123 |
| Dealer | dealer@virtualtrialroom.com | password123 |
| Buyer | buyer@virtualtrialroom.com | password123 |

## 🌱 Sustainability Impact
Virtual Trail Room aims to reduce textile waste by extending the life cycle of clothing. By choosing pre-owned items, our users have saved an estimated 1.2 tons of textile waste since inception.

---
Built with ❤️ for a greener future.
