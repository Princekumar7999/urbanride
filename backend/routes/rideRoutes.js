const express = require('express');
const router = express.Router();
const Ride = require('../models/Ride');

// GET all rides
router.get('/', async (req, res) => {
    try {
        const rides = await Ride.find().sort({ createdAt: -1 });
        res.json(rides);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST new ride
router.post('/', async (req, res) => {
    const rideData = req.body;

    // Check duplication
    const existing = await Ride.findOne({ id: rideData.id });
    if (existing) {
        return res.status(200).json({ message: 'Ride already exists', ride: existing });
    }

    const ride = new Ride(rideData);

    try {
        const newRide = await ride.save();
        res.status(201).json(newRide);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PATCH update ride (e.g. for rating)
router.patch('/:id', async (req, res) => {
    try {
        const updatedRide = await Ride.findOneAndUpdate(
            { id: req.params.id },
            { $set: req.body },
            { new: true }
        );
        if (!updatedRide) {
            return res.status(404).json({ message: 'Ride not found' });
        }
        res.json(updatedRide);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE ride
router.delete('/:id', async (req, res) => {
    try {
        const deletedRide = await Ride.findOneAndDelete({ id: req.params.id });
        if (!deletedRide) {
            return res.status(404).json({ message: 'Ride not found' });
        }
        res.json({ message: 'Ride deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
