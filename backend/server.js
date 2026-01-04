const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/trips', require('./routes/trips'));
app.use('/api/admin', require('./routes/admin'));

// Fallback for search (mocked for now)
app.get('/api/search/cities', (req, res) => {
    const cities = [
        { name: 'Paris', country: 'France', costIndex: 'High', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34' },
        { name: 'Tokyo', country: 'Japan', costIndex: 'High', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf' },
        { name: 'Bali', country: 'Indonesia', costIndex: 'Low', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4' },
        { name: 'New York', country: 'USA', costIndex: 'High', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9' },
        { name: 'Rome', country: 'Italy', costIndex: 'Medium', image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5' },
    ];
    const query = req.query.q?.toLowerCase() || '';
    const filtered = cities.filter(c => c.name.toLowerCase().includes(query) || c.country.toLowerCase().includes(query));
    res.json(filtered);
});

app.get('/api/search/activities', (req, res) => {
    const activities = [
        { name: 'Eiffel Tower Visit', cost: 25, category: 'Sightseeing' },
        { name: 'Sushi Making Class', cost: 50, category: 'Food' },
        { name: 'Surfing Lesson', cost: 30, category: 'Adventure' },
        { name: 'Colosseum Tour', cost: 40, category: 'History' },
    ];
    res.json(activities);
});

app.get('/api/weather', (req, res) => {
    const { city } = req.query;
    // Mock weather data
    const conditions = ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy'];
    const condition = conditions[Math.floor(Math.random() * conditions.length)];
    const temp = Math.floor(Math.random() * 15) + 15; // 15-30 deg
    res.json({ city, temp, condition });
});

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/globetrotter';
mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Socket.io Setup
const io = require('socket.io')(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    socket.on('join-trip', (tripId) => {
        socket.join(tripId);
    });

    socket.on('trip-update', (tripId) => {
        socket.to(tripId).emit('trip-refetch');
    });

    socket.on('disconnect', () => {
        // Handle disconnect if needed
    });
});
