import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Download, Share2, MapPin, DollarSign, Clock, CheckCircle, Circle, ClipboardList, CloudSun, UserPlus, Star, Receipt } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { io } from 'socket.io-client';

ChartJS.register(ArcElement, Tooltip, Legend);

const socket = io('http://localhost:5000');

const ItineraryView = () => {
    const { id } = useParams();
    const [trip, setTrip] = useState(null);
    const [weather, setWeather] = useState({});
    const [currency, setCurrency] = useState('USD');
    const [exchangeRate, setExchangeRate] = useState(1);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [newExpense, setNewExpense] = useState({ description: '', amount: 0 });

    const fetchTrip = async () => {
        const res = await axios.get(`http://localhost:5000/api/trips/${id}`);
        setTrip(res.data);
        if (res.data.stops.length > 0) {
            fetchWeather(res.data.stops[0].city);
        }
    };

    const fetchWeather = async (city) => {
        try {
            const res = await axios.get(`http://localhost:5000/api/weather?city=${city}`);
            setWeather(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCurrencyChange = (e) => {
        const value = e.target.value;
        setCurrency(value);
        const rates = { 'USD': 1, 'EUR': 0.92, 'GBP': 0.78, 'JPY': 150 };
        setExchangeRate(rates[value]);
    };

    useEffect(() => {
        fetchTrip();
        socket.emit('join-trip', id);
        socket.on('trip-refetch', fetchTrip);
        return () => socket.off('trip-refetch');
    }, [id]);

    const handleTogglePacked = async (index) => {
        const updatedPackingList = [...trip.packingList];
        updatedPackingList[index].packed = !updatedPackingList[index].packed;
        try {
            const res = await axios.put(`http://localhost:5000/api/trips/${id}`, { ...trip, packingList: updatedPackingList });
            setTrip(res.data);
            socket.emit('trip-update', id);
        } catch (err) {
            console.error(err);
        }
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        alert('Public itinerary link copied to clipboard!');
    };

    const handleInvite = () => {
        const inviteLink = `${window.location.origin}/join-trip/${id}`;
        navigator.clipboard.writeText(inviteLink);
        alert('Invite link for collaborators copied to clipboard!');
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`http://localhost:5000/api/trips/${id}/reviews`, newReview, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            setTrip(res.data);
            setNewReview({ rating: 5, comment: '' });
        } catch (err) {
            console.error(err);
        }
    };

    const handleExpenseSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`http://localhost:5000/api/trips/${id}/expenses`, {
                ...newExpense,
                splitBetween: [trip.owner, ...(trip.collaborators || [])]
            }, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            setTrip(res.data);
            setNewExpense({ description: '', amount: 0 });
            socket.emit('trip-update', id);
        } catch (err) {
            console.error(err);
        }
    };

    const handleTogglePublic = async () => {
        try {
            const res = await axios.put(`http://localhost:5000/api/trips/${id}`, { ...trip, isPublic: !trip.isPublic });
            setTrip(res.data);
            alert(`Trip is now ${res.data.isPublic ? 'Public' : 'Private'}`);
        } catch (err) {
            console.error(err);
        }
    };

    const [viewMode, setViewMode] = useState('list');
    const BUDGET_WARNING_THRESHOLD = 500;

    if (!trip) return <div className="container" style={{ padding: '100px', textAlign: 'center' }}><h2>Loading Itinerary...</h2></div>;

    const stopBudgets = trip.stops.map(s => s.activities.reduce((acc, act) => acc + act.cost, 0));
    const averageCostPerDay = trip.stops.length > 0 ? (trip.totalBudget / trip.stops.length).toFixed(2) : 0;

    const chartData = {
        labels: trip.stops.map(s => s.city),
        datasets: [{
            data: stopBudgets,
            backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
            borderWidth: 0,
        }]
    };

    return (
        <div className="container animate-fade" style={{ padding: '40px 0' }}>
            <div className="glass" style={{ padding: '0', overflow: 'hidden', marginBottom: '40px' }}>
                <div style={{ height: '300px', background: `linear-gradient(to bottom, transparent, var(--bg-dark)), url(${trip.coverPhoto || '/assets/hero_dubai.png'}) center/cover` }}></div>
                <div style={{ padding: '0 40px 40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '-50px' }}>
                        <div>
                            <h1 style={{ fontSize: '3rem', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>{trip.name}</h1>
                            <p style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.3)', width: 'fit-content', padding: '5px 15px', borderRadius: '20px' }}>
                                <Calendar size={18} /> {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <div className="glass" style={{ display: 'flex', padding: '5px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                                <button onClick={() => setViewMode('list')} className="btn" style={{ background: viewMode === 'list' ? 'var(--primary)' : 'transparent', padding: '8px 15px', fontSize: '0.85rem' }}>List</button>
                                <Link to={`/calendar/${id}`} className="btn" style={{ background: 'transparent', padding: '8px 15px', fontSize: '0.85rem', color: 'white', textDecoration: 'none' }}>Calendar</Link>
                            </div>
                            <button onClick={handleInvite} className="btn glass" title="Invite Collaborators" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', color: 'var(--primary)' }}>
                                <UserPlus size={20} /> <span style={{ fontSize: '0.9rem' }}>Invite{trip.collaborators?.length > 0 ? ` (${trip.collaborators.length})` : ''}</span>
                            </button>
                            <button onClick={handleShare} className="btn glass" title="Copy Public Link"><Share2 size={20} /></button>
                            <Link to={`/builder/${id}`} className="btn btn-primary" style={{ padding: '12px 30px' }}>Edit Plan</Link>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '40px' }}>
                <div>
                    {/* Interactive Journey Map */}
                    <div className="glass" style={{ padding: '30px', marginBottom: '40px' }}>
                        <h2 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <MapPin size={24} color="var(--primary)" /> Route Visualization
                        </h2>
                        <div style={{ height: '150px', background: 'rgba(255,255,255,0.02)', borderRadius: '15px', position: 'relative', display: 'flex', alignItems: 'center', padding: '0 40px' }}>
                            <div style={{ position: 'absolute', height: '2px', background: 'linear-gradient(to right, var(--primary), var(--secondary))', left: '60px', right: '60px', top: '50%' }}></div>
                            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', zIndex: 1 }}>
                                {trip.stops.map((stop, i) => (
                                    <div key={i} style={{ textAlign: 'center' }}>
                                        <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: i === 0 ? 'var(--primary)' : 'var(--secondary)', border: '4px solid var(--bg-dark)', margin: '0 auto 10px', boxShadow: '0 0 10px rgba(0,0,0,0.5)' }}></div>
                                        <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{stop.city}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <h2 style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <Clock size={24} color="var(--primary)" /> Journey Timeline
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                        {trip.stops.map((stop, idx) => {
                            const stopTotal = stop.activities.reduce((acc, act) => acc + act.cost, 0);
                            const isOverBudget = stopTotal > BUDGET_WARNING_THRESHOLD;
                            return (
                                <div key={idx} style={{ position: 'relative', paddingLeft: '50px', borderLeft: '3px solid var(--primary)' }}>
                                    <div style={{ position: 'absolute', left: '-13px', top: '0', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', border: '5px solid var(--bg-dark)', boxShadow: '0 0 15px var(--primary)' }}></div>
                                    <div className="glass" style={{ padding: '30px', border: isOverBudget ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--glass-border)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                            <div>
                                                <h3 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.5rem' }}>{stop.city}</h3>
                                                {isOverBudget && <p style={{ margin: '5px 0 0 0', color: '#ef4444', fontSize: '0.75rem', fontWeight: 'bold' }}>⚠️ High Cost Day</p>}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                                <MapPin size={14} /> Destination {idx + 1}
                                            </div>
                                        </div>
                                        {stop.activities.length > 0 ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                                {stop.activities.map((act, aIdx) => (
                                                    <div key={aIdx} className="glass" style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)', padding: '15px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                        <div>
                                                            <p style={{ margin: '0 0 5px 0', fontWeight: '600' }}>{act.name}</p>
                                                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Curated Activity</p>
                                                        </div>
                                                        <span style={{ fontWeight: '700', color: 'var(--secondary)' }}>${act.cost}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', padding: '20px', textAlign: 'center', background: 'rgba(255,255,255,0.01)', borderRadius: '10px' }}>No activities planned yet.</p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    {weather.city && (
                        <div className="glass" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(16, 185, 129, 0.1))' }}>
                            <CloudSun size={40} color="var(--primary)" />
                            <div>
                                <h4 style={{ margin: 0 }}>{weather.city} Weather</h4>
                                <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>{weather.temp}°C • {weather.condition}</p>
                            </div>
                        </div>
                    )}

                    <div className="glass" style={{ padding: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <DollarSign size={20} color="var(--secondary)" /> Financials
                            </h3>
                            <select
                                value={currency}
                                onChange={handleCurrencyChange}
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '5px 10px', borderRadius: '8px', cursor: 'pointer' }}
                            >
                                <option value="USD">USD ($)</option>
                                <option value="EUR">EUR (€)</option>
                                <option value="GBP">GBP (£)</option>
                                <option value="JPY">JPY (¥)</option>
                            </select>
                        </div>
                        <div style={{ height: '250px', display: 'flex', justifyContent: 'center', marginBottom: '30px' }}>
                            {trip.totalBudget > 0 ? <Pie data={chartData} options={{ plugins: { legend: { position: 'bottom' } } }} /> : <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>Add activities to visualize spending</p>}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                            <div style={{ textAlign: 'center', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', margin: '0 0 5px 0' }}>Daily Avg</p>
                                <h4 style={{ margin: 0 }}>{currency === 'USD' ? '$' : ''}{(averageCostPerDay * exchangeRate).toFixed(2)} {currency !== 'USD' ? currency : ''}</h4>
                            </div>
                            <div style={{ textAlign: 'center', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', margin: '0 0 5px 0' }}>Total Days</p>
                                <h4 style={{ margin: 0 }}>{trip.stops.length}</h4>
                            </div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '15px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.8rem' }}>Estimated Total</p>
                            <h2 style={{ color: 'var(--secondary)', fontSize: '2.5rem', margin: 0 }}>
                                {currency === 'USD' ? '$' : ''}{(trip.totalBudget * exchangeRate).toLocaleString()} {currency !== 'USD' ? currency : ''}
                            </h2>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Receipt size={20} color="var(--primary)" /> Split the Bill
                        </h3>
                        {trip.expenses?.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                                {trip.expenses.map((exp, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                        <div>
                                            <p style={{ margin: 0, fontWeight: 'bold', fontSize: '0.9rem' }}>{exp.description}</p>
                                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Paid by {exp.paidBy?.firstName || 'Owner'}</p>
                                        </div>
                                        <span style={{ fontWeight: '700', color: 'var(--secondary)' }}>${exp.amount}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginBottom: '20px' }}>No shared expenses yet.</p>
                        )}
                        <form onSubmit={handleExpenseSubmit} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
                            <input
                                placeholder="Description (e.g. Dinner)"
                                value={newExpense.description}
                                onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                                style={{ marginBottom: '10px', fontSize: '0.9rem' }}
                            />
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <input
                                    type="number"
                                    placeholder="Amount"
                                    value={newExpense.amount}
                                    onChange={(e) => setNewExpense({ ...newExpense, amount: Number(e.target.value) })}
                                    style={{ fontSize: '0.9rem' }}
                                />
                                <button type="submit" className="btn btn-primary" style={{ height: '45px', padding: '0 20px' }}>Add</button>
                            </div>
                        </form>
                    </div>

                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <ClipboardList size={20} color="var(--primary)" /> Smart Packing List
                        </h3>
                        {trip.packingList?.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {trip.packingList.map((item, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => handleTogglePacked(idx)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            cursor: 'pointer',
                                            padding: '8px',
                                            borderRadius: '8px',
                                            transition: 'background 0.2s',
                                            background: item.packed ? 'rgba(16, 185, 129, 0.1)' : 'transparent'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = item.packed ? 'rgba(16, 185, 129, 0.1)' : 'transparent'}
                                    >
                                        {item.packed ? <CheckCircle size={18} color="#10b981" /> : <Circle size={18} color="var(--text-muted)" />}
                                        <span style={{
                                            fontSize: '0.9rem',
                                            textDecoration: item.packed ? 'line-through' : 'none',
                                            color: item.packed ? 'var(--text-muted)' : 'white'
                                        }}>
                                            {item.item}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>No packing suggestions. Use Magic AI in Builder to generate!</p>
                        )}
                    </div>

                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Star size={20} color="#f59e0b" /> Traveler Reviews
                        </h3>
                        {trip.reviews?.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
                                {trip.reviews.map((rev, idx) => (
                                    <div key={idx} style={{ padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', borderLeft: '3px solid #f59e0b' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{rev.user?.firstName}</span>
                                            <div style={{ display: 'flex', color: '#f59e0b' }}>
                                                {[...Array(rev.rating)].map((_, i) => <Star key={i} size={12} fill="#f59e0b" />)}
                                            </div>
                                        </div>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{rev.comment}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginBottom: '20px' }}>Be the first to review this trip!</p>
                        )}

                        <form onSubmit={handleReviewSubmit} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                {[1, 2, 3, 4, 5].map(num => (
                                    <Star
                                        key={num}
                                        size={20}
                                        fill={num <= newReview.rating ? "#f59e0b" : "none"}
                                        color="#f59e0b"
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => setNewReview({ ...newReview, rating: num })}
                                    />
                                ))}
                            </div>
                            <textarea
                                value={newReview.comment}
                                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                placeholder="Write a review..."
                                style={{ height: '80px', fontSize: '0.9rem' }}
                            />
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', fontSize: '0.9rem' }}>Post Review</button>
                        </form>
                    </div>

                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px' }}>Plan Actions</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <button onClick={() => window.print()} className="btn" style={{ background: 'rgba(255,255,255,0.04)', color: 'white', width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px', padding: '15px' }}>
                                <Download size={18} color="var(--primary)" /> Export Itinerary (PDF)
                            </button>
                            <button onClick={() => window.open(`https://www.google.com/maps/search/${trip.stops[0]?.city || ''}`, '_blank')} className="btn" style={{ background: 'rgba(255,255,255,0.04)', color: 'white', width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px', padding: '15px' }}>
                                <MapPin size={18} color="#10b981" /> Open in Google Maps
                            </button>
                            <button onClick={handleTogglePublic} className="btn" style={{ background: 'rgba(255,255,255,0.04)', color: 'white', width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px', padding: '15px' }}>
                                <Share2 size={18} color={trip.isPublic ? 'var(--secondary)' : '#94a3b8'} /> {trip.isPublic ? 'Trip is Public (Live)' : 'Go Public (Share)'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItineraryView;
