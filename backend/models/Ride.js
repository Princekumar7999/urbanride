const mongoose = require('mongoose');

const RideSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    date: { type: String, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    amount: { type: Number, required: true },
    mode: { type: String, required: true },
    status: { type: String, required: true },
    carType: { type: String },
    rating: { type: Number },
    feedback: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Ride', RideSchema);
