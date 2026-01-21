const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const rideRoutes = require('./routes/rideRoutes');
const authRoutes = require('./routes/authRoutes');

app.use('/api/rides', rideRoutes);
// app.use('/api/auth', authRoutes); // handled below? No, handling it cleanly here.
app.use('/api/auth', authRoutes);
const paymentRoutes = require('./routes/paymentRoutes');
app.use('/api/payments', paymentRoutes);

// Database Connection
// MONGODB_URI should be provided in .env
// Fallback to local if not provided (for development)
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/urbanride';

mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err);
        console.log('💡 TIP: Make sure MongoDB is running or provide MONGODB_URI in .env');
    });

app.get('/', (req, res) => {
    res.send(' UrbanRide API is Running');
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
