const mongoose = require('mongoose');
const User = require('./models/User');
const Trip = require('./models/Trip');
const bcrypt = require('bcryptjs');

const MONGO_URI = 'mongodb://localhost:27017/globetrotter';

const seedData = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Trip.deleteMany({});

        // Create Users
        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('password123', salt);

        const users = await User.insertMany([
            { firstName: 'Alice', lastName: 'Explorer', email: 'alice@example.com', password },
            { firstName: 'Bob', lastName: 'Traveler', email: 'bob@example.com', password },
            { firstName: 'Charlie', lastName: 'Nomad', email: 'charlie@example.com', password }
        ]);

        console.log('Users seeded.');

        // Create Trips
        const trips = [
            {
                name: 'Cherry Blossom Special',
                owner: users[0]._id,
                startDate: new Date('2026-04-01'),
                endDate: new Date('2026-04-05'),
                isPublic: true,
                stops: [
                    {
                        city: 'Kyoto',
                        activities: [
                            { name: 'Arashiyama Bamboo Grove', cost: 0, category: 'Nature' },
                            { name: 'Tea Ceremony', cost: 40, category: 'Culture' }
                        ]
                    }
                ],
                totalBudget: 1200,
                packingList: [
                    { item: 'Light Jacket', packed: true },
                    { item: 'Camera', packed: false }
                ],
                reviews: [
                    { user: users[1]._id, rating: 5, comment: 'Absolutely magical experience!' }
                ]
            },
            {
                name: 'European Art Tour',
                owner: users[1]._id,
                startDate: new Date('2026-06-15'),
                endDate: new Date('2026-06-25'),
                isPublic: true,
                stops: [
                    {
                        city: 'Paris',
                        activities: [
                            { name: 'Louvre Museum', cost: 20, category: 'Art' },
                            { name: 'Eiffel Tower Picnic', cost: 0, category: 'Leisure' }
                        ]
                    },
                    {
                        city: 'London',
                        activities: [
                            { name: 'British Museum', cost: 0, category: 'History' },
                            { name: 'West End Show', cost: 80, category: 'Entertainment' }
                        ]
                    }
                ],
                totalBudget: 2500,
                expenses: [
                    { description: 'Train from Paris to London', amount: 90, paidBy: users[1]._id, splitBetween: [users[1]._id, users[2]._id] }
                ]
            }
        ];

        await Trip.insertMany(trips);
        console.log('Trips seeded.');

        console.log('Seeding complete! User: alice@example.com, Pass: password123');
        process.exit();
    } catch (err) {
        console.error('Error seeding data:', err);
        process.exit(1);
    }
};

seedData();
