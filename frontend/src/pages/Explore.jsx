import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Users, MapPin, Calendar, Heart, Share2 } from 'lucide-react';

const Explore = () => {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPublicTrips = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/trips/public');
                setTrips(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchPublicTrips();
    }, []);

    const handleLike = (id) => {
        alert('You liked this trip! Added to your inspirations.');
    };

    const handleCopyTrip = async (originalTrip) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return alert('Please login to copy trips.');

            const newTrip = {
                name: `Copy of ${originalTrip.name}`,
                description: originalTrip.description,
                startDate: originalTrip.startDate,
                endDate: originalTrip.endDate,
                coverPhoto: originalTrip.coverPhoto,
                stops: originalTrip.stops.map(s => ({
                    city: s.city,
                    activities: s.activities.map(a => ({ name: a.name, cost: a.cost }))
                })),
                isPublic: false
            };
            const res = await axios.post('http://localhost:5000/api/trips', newTrip, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Trip successfully copied to your dashboard!');
            navigate(`/itinerary/${res.data._id}`);
        } catch (err) {
            console.error(err);
            alert('Failed to copy trip. Make sure you are logged in.');
        }
    };

    if (loading) return <div className="container" style={{ padding: '100px', textAlign: 'center' }}><h2>Discovering Journeys...</h2></div>;

    return (
        <div className="container animate-fade" style={{ padding: '40px 0' }}>
            <header style={{ marginBottom: '50px', textAlign: 'center' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '10px' }}>Community Explore</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Get inspired by fellow travelers and copy their itineraries</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '30px' }}>
                {trips.length > 0 ? trips.map(trip => (
                    <div key={trip._id} className="glass" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ height: '200px', background: `url(${trip.coverPhoto || '/assets/hero_switzerland.png'}) center/cover` }}></div>
                        <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h3 style={{ margin: 0 }}>{trip.name}</h3>
                                <button onClick={() => handleLike(trip._id)} className="btn" style={{ padding: '5px', background: 'transparent' }}><Heart size={20} color="#f43f5e" /></button>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '10px 0' }}>By {trip.owner?.firstName} {trip.owner?.lastName}</p>

                            <div style={{ display: 'flex', gap: '15px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={14} /> {trip.stops.length} Stops</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={14} /> {new Date(trip.startDate).toLocaleDateString()}</span>
                            </div>

                            <div style={{ marginTop: 'auto', display: 'flex', gap: '10px' }}>
                                <button onClick={() => navigate(`/itinerary/${trip._id}`)} className="btn btn-primary" style={{ flex: 2 }}>View Itinerary</button>
                                <button onClick={() => handleCopyTrip(trip)} className="btn glass" style={{ flex: 1 }} title="Copy Trip to My Plans"><Share2 size={18} /></button>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="glass" style={{ padding: '60px', textAlign: 'center', gridColumn: '1 / -1' }}>
                        <p style={{ color: 'var(--text-muted)' }}>No public trips shared yet. Be the first to share your journey!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Explore;
