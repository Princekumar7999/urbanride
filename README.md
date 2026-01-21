# UrbanRide - Full Stack Ride Booking App

UrbanRide is a comprehensive ride booking application built with React Native (Expo) and a Node.js/Express backend with MongoDB. It demonstrates a full-stack mobile architecture with real-time data persistence, user authentication, and interactive maps.

## 🚀 Features

### Core Functionality
-   **User Authentication**: Secure Sign Up and Login with JWT and Bcrypt (Password Hashing).
-   **Ride Booking**: Simulate booking a ride, finding a driver, and completing a trip.
-   **Ride History**: View past rides fetched directly from the MongoDB database.
-   **Ride Management**: Delete rides from history (CRUD compliance).
-   **Real-time Updates**: Status changes (Pending -> Completed) are synced.
-   **Rating System**: Rate drivers and leave feedback (saved to database).
-   **Profile Management**: View user details and manage session.

### Technical Highlights
-   **Persistent Storage**: migrated from `AsyncStorage` to MongoDB Atlas.
-   **REST API**: Custom Node.js API for Auth and Rides.
-   **Context API**: `AuthContext` and `RideContext` for global state management.
-   **Maps Integration**: `react-native-maps` for Native and Leaflet for Web.

## 🛠 Tech Stack

-   **Frontend**: React Native, Expo, TypeScript, React Navigation.
-   **Backend**: Node.js, Express.js.
-   **Database**: MongoDB (Mongoose ODM).
-   **Styling**: Custom Theme System (Colors, Spacing, Shadows).

## 📦 Installation & Setup

### Prerequisites
-   Node.js & npm installed.
-   MongoDB Atlas Connection String.

### 1. Backend Setup
```bash
cd backend
npm install
# Create a .env file with:
# PORT=5000
# MONGODB_URI=your_mongodb_connection_string
# JWT_SECRET=your_jwt_secret
npm start
```
The server will start on `http://localhost:5000`.

### 2. Frontend Setup
```bash
# In the root directory
npm install
npm start
```
-   Press `a` to open in Android Emulator (ensure backend is reachable at `10.0.2.2`).
-   Press `i` to open in iOS Simulator.

### ⚠️ Testing on Physical Device
If you are running the app on a real phone via Expo Go:
1.  Find your computer's LAN IP address (e.g., `192.168.1.5`).
2.  Update `src/services/api.ts` with this IP:
    ```typescript
    const LAN_IP = '192.168.1.5';
    ```
3.  Reload the app.
*Note: This is required because 'localhost' on a phone refers to the phone itself, not your computer.*

## 🔗 API Endpoints

### Auth
-   `POST /api/auth/register` - Create a new user.
-   `POST /api/auth/login` - Authenticate user.

### Rides
-   `GET /api/rides` - Get all ride history.
-   `POST /api/rides` - Create a new ride.
-   `PATCH /api/rides/:id` - Update ride (e.g., add rating).
-   `DELETE /api/rides/:id` - Delete a ride.

## 📱 Screens
1.  **Login/Signup**: Entry point.
2.  **Home**: Map view, search destination, book ride.
3.  **Finding Driver**: Overlay simulation.
4.  **Payment**: Simulate payment processing.
5.  **Rating**: Submit review for the driver.
6.  **History**: List of all past trips.
7.  **Profile**: User info and logout.

## 📝 Student Info
-   Project: UrbanRide Final Submission
-   Goal: 100% Requirements Coverage
