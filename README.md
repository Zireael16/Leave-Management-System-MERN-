Employee Leave Management System

A full-stack MERN application designed to streamline the employee leave management process. This system allows employees to check leave balances and apply for leaves, while managers can review, approve, or reject requests in real-time.

🚀 Tech Stack

Frontend: React (Vite), Redux Toolkit, Tailwind CSS

Backend: Node.js, Express.js

Database: MongoDB (Mongoose)

Authentication: JWT (JSON Web Tokens) with Bcrypt hashing

✨ Features

👨‍💼 Employee

Secure Registration & Login: Create an account and log in securely.

Dashboard: View real-time leave balances (Sick, Casual, Vacation).

Apply for Leave: Select specific dates and provide reasons.

Leave History: Track the status (Pending, Approved, Rejected) of all past requests.

👩‍💼 Manager

Manager Dashboard: View team statistics (Total Pending, Approved, Rejected).

Review Requests: See detailed requests including employee name, type, and reason.

Actionable Insights: Approve or Reject leaves with a single click.

Logic Validation: Prevents approval if the employee has insufficient balance.

🛠️ Setup Instructions

Follow these steps to run the application locally.

Prerequisites

Node.js installed

MongoDB installed locally OR a MongoDB Atlas connection string

1. Backend Setup (Server)

Navigate to the backend folder:

cd backend


Install dependencies:

npm install


Create a .env file in the backend folder and add the following:

PORT=5000
MONGO_URI=mongodb://localhost:27017/leave_management_db
JWT_SECRET=your_super_secret_key_123


Start the server:

npm run dev


You should see: Server started on port 5000 & MongoDB Connected

2. Frontend Setup (Client)

Open a new terminal and navigate to the frontend folder:

cd frontend


Install dependencies:

npm install


Start the React app:

npm run dev


Open your browser and visit the URL shown (usually http://localhost:5173 or http://localhost:3000).

📡 API Endpoints

Method

Endpoint

Description

Access

POST

/api/auth/register

Register a new user

Public

POST

/api/auth/login

Login user & get token

Public

GET

/api/auth/me

Get current user profile

Private

POST

/api/leaves

Apply for a new leave

Employee

GET

/api/leaves/my-requests

View my leave history

Employee

GET

/api/leaves/balance

Get current leave balance

Employee

GET

/api/leaves/all

View all leave requests

Manager

PUT

/api/leaves/:id/status

Approve or Reject leave

Manager

📸 Screenshots
![alt text](assets/login.png)
![alt text](assets/employee-dashboard.png)
![alt text](assets/manager-dashboard.png)

📄 License

This project is for educational purposes.