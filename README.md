# Task-Management-API

**Developed by Paul Sarfo**

A robust, RESTful Task Management API built with **Node.js**, **Express.js**, **TypeScript**, and **Prisma ORM**.

This project provides a comprehensive foundation for a task management or project management application, featuring secure authentication, role-based authorization, data validation, and robust error handling.

## 🚀 Features

- **User Authentication:** Secure signup and login using **JWT** and **bcrypt**.
- **Role-Based Authorization:** Supports `USER` and `ADMIN` roles for accessing protected endpoints.
- **Task Management:** Full CRUD operations (Create, Read, Update, Delete) for tasks.
- **Advanced Querying:** Filter, sort, and search tasks with ease (pagination included).
- **Type Safety & Validation:** Strongly typed with **TypeScript** and robust input validation using **Zod**.
- **Modern ORM:** Used **Prisma ORM** with an SQLite database for seamless data modeling and fast local development.
- **Security Best Practices:** Configured with **Helmet** and **CORS**.
- **Standardized Error Handling:** Global error handling middleware for consistent API responses.

## 🛠️ Tech Stack

- **Backend Framework:** Node.js, Express.js
- **Language:** TypeScript
- **Database ORM:** Prisma
- **Database:** SQLite (can easily be swapped to PostgreSQL/MySQL)
- **Validation:** Zod
- **Authentication:** JSON Web Tokens (JWT) & bcrypt

## 📦 Getting Started

### Prerequisites

Make sure you have Node.js installed on your machine.

### Installation

1. Clone the repository and navigate into the folder:
   ```bash
   cd task-management-api
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables. Update the `.env` file with your config:
   ```env
   DATABASE_URL="file:./dev.db"
   PORT=5000
   JWT_SECRET="your_secret_key"
   NODE_ENV="development"
   ```

4. Push the schema to the database to sync and generate the Prisma Client:
   ```bash
   npx prisma db push
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

The server should be running on `http://localhost:5000`.

## 📖 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate user and get JWT
- `GET /api/auth/me` - Get current authenticated user (Protected)

### Tasks (Protected Routes)
- `POST /api/tasks/` - Create a new task
- `GET /api/tasks/` - Get all tasks (supports query params: `?status=TODO&priority=HIGH&page=1&limit=10&search=keyword`)
- `GET /api/tasks/:id` - Get a specific task by ID
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Response Format
All endpoints return a standardized JSON format:
```json
{
  "status": "success",
  "data": { ... }
}
```
If an error occurs:
```json
{
  "status": "error",
  "message": "Error details..."
}
```

## 📜 License
MIT License
