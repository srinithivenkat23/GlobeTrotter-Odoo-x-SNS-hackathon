const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const auth = require('../middleware/auth');

// Get Public Trips
router.get('/public', async (req, res) => {
    try {
        const trips = await Trip.find({ isPublic: true }).populate('owner', 'firstName lastName');
        res.json(trips);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create Trip
router.post('/', auth, async (req, res) => {
    try {
        const trip = new Trip({
            ...req.body,
            owner: req.user.id
        });
        await trip.save();
        res.status(201).json(trip);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get User Trips
router.get('/', auth, async (req, res) => {
    try {
        const trips = await Trip.find({ owner: req.user.id });
        res.json(trips);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Single Trip
router.get('/:id', async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });
        res.json(trip);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update Trip
router.put('/:id', auth, async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { _id: req.params.id, owner: req.user.id },
            req.body,
            { new: true }
        );
        if (!trip) return res.status(404).json({ message: 'Trip not found or unauthorized' });
        res.json(trip);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete Trip
router.delete('/:id', auth, async (req, res) => {
    try {
        const trip = await Trip.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
        if (!trip) return res.status(404).json({ message: 'Trip not found or unauthorized' });
        res.json({ message: 'Trip deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// AI Itinerary Generation
router.post('/generate-ai', auth, async (req, res) => {
    try {
        const { prompt, city } = req.body;
        const aiData = require('../utils/aiData');

        // Simple logic to match city for the mock AI
        const match = Object.keys(aiData).find(key => city.toLowerCase().includes(key.toLowerCase()));
        const suggestedData = match ? aiData[match] : {
            stops: [{ city, activities: [{ name: "Explore Local Landmarks", cost: 20, category: "Sightseeing" }] }],
            packing: ["Travel guide", "Camera", "Positive vibes"]
        };

        res.json({
            name: `AI: ${city} Adventure`,
            stops: suggestedData.stops,
            packingList: suggestedData.packing.map(item => ({ item, packed: false }))
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Join Trip as Collaborator
router.post('/:id/join', auth, async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });

        if (trip.owner.toString() === req.user.id) {
            return res.status(400).json({ message: 'Owner cannot join as collaborator' });
        }

        if (!trip.collaborators.includes(req.user.id)) {
            trip.collaborators.push(req.user.id);
            await trip.save();
        }

        res.json(trip);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add Review
router.post('/:id/reviews', auth, async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });

        const review = {
            user: req.user.id,
            rating: req.body.rating,
            comment: req.body.comment
        };

        trip.reviews.push(review);
        await trip.save();

        const updatedTrip = await Trip.findById(req.params.id).populate('reviews.user', 'firstName lastName');
        res.status(201).json(updatedTrip);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add Expense
router.post('/:id/expenses', auth, async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });

        const expense = {
            description: req.body.description,
            amount: req.body.amount,
            paidBy: req.user.id,
            splitBetween: req.body.splitBetween || [req.user.id] // Default split with self if no collaborators
        };

        trip.expenses.push(expense);
        await trip.save();

        const updatedTrip = await Trip.findById(req.params.id)
            .populate('expenses.paidBy', 'firstName lastName')
            .populate('expenses.splitBetween', 'firstName lastName');

        res.status(201).json(updatedTrip);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
