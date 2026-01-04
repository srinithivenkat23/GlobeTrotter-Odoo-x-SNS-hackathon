import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plus, TrendingUp, MapPin } from 'lucide-react';

const Dashboard = () => {
    const [recentTrips, setRecentTrips] = useState([]);
    const [recommendedCities, setRecommendedCities] = useState([]);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const tripsRes = await axios.get('http://localhost:5000/api/trips');
                setRecentTrips(tripsRes.data.slice(0, 3));
                const citiesRes = await axios.get('http://localhost:5000/api/search/cities');
                setRecommendedCities(citiesRes.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="container animate-fade">
            <header style={{
                padding: '80px 40px',
                textAlign: 'center',
                borderRadius: '24px',
                marginBottom: '40px',
                background: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('/assets/hero_switzerland.png') center/cover`,
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}>
                <h1 style={{ fontSize: '3.5rem', marginBottom: '15px', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>Hi, {user?.firstName || 'Traveler'}!</h1>
                <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.4rem', fontWeight: '300' }}>Where is GlobeTrotter taking you next?</p>
                <button
                    onClick={() => navigate('/create-trip')}
                    className="btn btn-primary"
                    style={{ marginTop: '30px', padding: '15px 40px', fontSize: '1.1rem', display: 'inline-flex', alignItems: 'center', gap: '10px', background: 'var(--secondary)' }}
                >
                    <Plus size={24} /> Plan New Trip
                </button>
            </header>

            <section style={{ marginBottom: '60px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h2>Your Recent Itineraries</h2>
                    <Link to="/my-trips" style={{ color: 'var(--primary)', textDecoration: 'none' }}>View All</Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                    {recentTrips.length > 0 ? recentTrips.map(trip => (
                        <div key={trip._id} className="glass" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ height: '150px', background: `url(${trip.coverPhoto || '/assets/hero_switzerland.png'}) center/cover`, position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.6)', padding: '5px 10px', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--secondary)' }}>
                                    Budget: ${trip.totalBudget || 0}
                                </div>
                            </div>
                            <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ marginBottom: '5px' }}>{trip.name}</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                                </p>
                                <button onClick={() => navigate(`/itinerary/${trip._id}`)} className="btn btn-primary" style={{ width: '100%', marginTop: 'auto' }}>Open Trip</button>
                            </div>
                        </div>
                    )) : (
                        <div className="glass" style={{ padding: '40px', textAlign: 'center', gridColumn: '1 / -1' }}>
                            <p style={{ color: 'var(--text-muted)' }}>No trips planned yet. Let's start one!</p>
                        </div>
                    )}
                </div>
            </section>

            <section style={{ marginBottom: '60px' }}>
                <h2 style={{ marginBottom: '30px' }}>Recommended for you</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {recommendedCities.map((city, idx) => (
                        <div key={idx} className="glass" style={{ overflow: 'hidden', transition: 'transform 0.3s' }}>
                            <div style={{ height: '180px', background: `url(${city.image}) center/cover` }}></div>
                            <div style={{ padding: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3>{city.name}</h3>
                                    <span style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.1)' }}>{city.costIndex} Cost</span>
                                </div>
                                <p style={{ color: 'var(--text-muted)', margin: '10px 0' }}><MapPin size={14} /> {city.country}</p>
                                <button
                                    onClick={() => navigate('/create-trip', { state: { city: city.name } })}
                                    className="btn"
                                    style={{ border: '1px solid var(--primary)', color: 'var(--primary)', width: '100%' }}
                                >
                                    Plan Trip to {city.name}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div >
    );
};

export default Dashboard;
