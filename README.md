# HelpDesk Backend

Backend API for a customer ticket management system built with Express, MongoDB, and Mongoose.

## Features
- **User Authentication**: Register, login, and logout using JWT and refresh tokens.
- **Ticket Management**: Create, view, update status, and delete tickets.
- **Comment System**: Add comments to individual tickets.
- **Admin Dashboard**: Admin-specific ticket management operations.

## Tech Stack
- Node.js
- Express
- MongoDB & Mongoose
- JSON Web Tokens (JWT)
- Bcryptjs for password hashing

## Getting Started

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.sample` to `.env` and fill in the values.
4. Run in development mode:
   ```bash
   npm run dev
   ```
