# 💸 Expense Splitter

A full-stack web application to split expenses among friends and groups. Create groups, add expenses, split costs equally, and track who owes whom — all in one place.

---

## 🖥️ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React.js, Tailwind CSS, Axios     |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB (Mongoose)                |
| Auth       | JWT + bcryptjs                    |

---

## 📁 Project Structure

```
km/
├── client/                        # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── GroupDetails.jsx
│   │   │   └── AddExpenseForm.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── server/                        # Express backend
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   ├── groupController.js
    │   ├── expenseController.js
    │   └── balanceController.js
    ├── middleware/
    │   └── auth.js
    ├── models/
    │   ├── User.js
    │   ├── Group.js
    │   └── Expense.js
    ├── routes/
    │   ├── auth.js
    │   ├── groups.js
    │   ├── expenses.js
    │   └── balances.js
    ├── .env
    ├── server.js
    └── package.json
```

---

## ⚙️ Prerequisites

Make sure you have the following installed:

- [Node.js v18+](https://nodejs.org/) (v26 recommended)
- [MongoDB](https://www.mongodb.org/) running locally on port `27017`
- npm (comes with Node.js)

---

## 🚀 Getting Started

### 1. Clone or navigate to the project

```bash
cd ~/Desktop/km
```

### 2. Install and start MongoDB

```bash
# Import MongoDB GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# Add MongoDB repo
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 3. Use the correct Node version

```bash
nvm use 26
nvm alias default 26
```

### 4. Setup and start the Backend

```bash
cd server
npm install
npm run dev
```

Backend runs at: `http://localhost:5000`

### 5. Setup and start the Frontend

Open a new terminal:

```bash
cd client
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔐 Environment Variables

The `server/.env` file contains:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/expense_splitter
JWT_SECRET=your_super_secret_jwt_key_change_this
```

> Change `JWT_SECRET` to a strong random string before deploying.

---

## 📌 API Endpoints

### Auth
| Method | Endpoint             | Description         |
|--------|----------------------|---------------------|
| POST   | /api/auth/register   | Register a new user |
| POST   | /api/auth/login      | Login               |
| GET    | /api/auth/me         | Get current user    |

### Groups
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/groups                 | Create a group           |
| GET    | /api/groups                 | Get all your groups      |
| GET    | /api/groups/:id             | Get a single group       |
| POST   | /api/groups/:id/members     | Add a member by email    |

### Expenses
| Method | Endpoint                              | Description               |
|--------|---------------------------------------|---------------------------|
| POST   | /api/groups/:group_id/expenses        | Add an expense            |
| GET    | /api/groups/:group_id/expenses        | Get all group expenses    |
| DELETE | /api/groups/:group_id/expenses/:id    | Delete an expense         |

### Balances
| Method | Endpoint                          | Description                  |
|--------|-----------------------------------|------------------------------|
| GET    | /api/groups/:group_id/balances    | Get balances for a group     |
| GET    | /api/dashboard                    | Get dashboard summary        |

---

## ✨ Features

- **Authentication** — Register, login, JWT-based protected routes
- **Groups** — Create groups, add members by email
- **Expenses** — Add expenses with title, amount, paid by, split among
- **Equal Split** — Automatically splits cost equally among selected members
- **Balance Calculation** — Simplified debt settlement (e.g. "Rahul owes Amit ₹250")
- **Dashboard** — See total expenses, groups joined, amount you owe and are owed
- **Responsive UI** — Clean minimal design with Tailwind CSS

---

## 📸 Pages

| Page           | Route            |
|----------------|------------------|
| Login          | /login           |
| Register       | /register        |
| Dashboard      | /dashboard       |
| Group Details  | /groups/:id      |

---

## 📝 Notes

- To add a member to a group, that person must be registered in the app first
- Only the group creator can add new members
- Only the expense creator can delete an expense
- Balances are calculated automatically on every page load

---

## 👨‍💻 Author

Built with ❤️ using React, Express, and MongoDB.
