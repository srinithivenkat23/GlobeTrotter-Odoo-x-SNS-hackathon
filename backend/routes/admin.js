const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Mock Admin check - for hackathon, we can just allow access for demo
router.get('/stats', auth, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalTrips = await Trip.countDocuments();
        const publicTrips = await Trip.countDocuments({ isPublic: true });

        // Stats for chart
        const tripsByMonth = [
            { month: 'Jan', count: 5 },
            { month: 'Feb', count: 8 },
            { month: 'Mar', count: 12 },
            { month: 'Apr', count: totalTrips },
        ];

        res.json({
            totalUsers,
            totalTrips,
            publicTrips,
            tripsByMonth,
            topCities: ['Paris', 'Tokyo', 'Bali', 'London', 'New York']
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
