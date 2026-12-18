# Hotel Room Booking Management System - REST API

REST API built with Node.js, Express.js, MongoDB, and Mongoose for managing hotel rooms.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/hotel_booking_db
   ```

3. Start the server:
   ```bash
   npm start
   ```
   Or in development mode:
   ```bash
   npm run dev
   ```

## API Endpoints (Module 1: Room Management)

| Method | Endpoint         | Description        |
| ------ | ---------------- | ------------------ |
| POST   | `/api/rooms`     | Add a new room     |
| GET    | `/api/rooms`     | Retrieve all rooms |
| GET    | `/api/rooms/:id` | Retrieve room by ID|
| PUT    | `/api/rooms/:id` | Update room details|
| DELETE | `/api/rooms/:id` | Delete room        |
