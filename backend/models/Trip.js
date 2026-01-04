const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    cost: { type: Number, default: 0 },
    category: { type: String },
    time: { type: String },
    duration: { type: String }
});

const stopSchema = new mongoose.Schema({
    city: { type: String, required: true },
    startDate: { type: Date },
    endDate: { type: Date },
    activities: [activitySchema]
});

const tripSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    startDate: { type: Date },
    endDate: { type: Date },
    coverPhoto: { type: String },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    stops: [stopSchema],
    isPublic: { type: Boolean, default: false },
    totalBudget: { type: Number, default: 0 },
    packingList: [{ item: String, packed: { type: Boolean, default: false } }],
    collaborators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    reviews: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        comment: String,
        createdAt: { type: Date, default: Date.now }
    }],
    expenses: [{
        description: String,
        amount: Number,
        paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        splitBetween: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        createdAt: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trip', tripSchema);
