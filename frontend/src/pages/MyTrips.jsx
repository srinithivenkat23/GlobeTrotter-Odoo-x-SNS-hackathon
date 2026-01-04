import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Trash2, Eye } from 'lucide-react';

const MyTrips = () => {
    const [trips, setTrips] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTrips = async () => {
            const res = await axios.get('http://localhost:5000/api/trips');
            setTrips(res.data);
        };
        fetchTrips();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Delete this trip?')) {
            await axios.delete(`http://localhost:5000/api/trips/${id}`);
            setTrips(trips.filter(t => t._id !== id));
        }
    };

    return (
        <div className="container animate-fade" style={{ padding: '40px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h1>My Trips</h1>
                <button onClick={() => navigate('/create-trip')} className="btn btn-primary">New Trip</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                {trips.length > 0 ? trips.map(trip => (
                    <div key={trip._id} className="glass" style={{ display: 'flex', padding: '20px', gap: '25px', alignItems: 'center' }}>
                        <div style={{ width: '180px', height: '120px', borderRadius: '8px', background: `url(${trip.coverPhoto || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828'}) center/cover` }}></div>
                        <div style={{ flex: 1 }}>
                            <h3 style={{ fontSize: '1.4rem' }}>{trip.name}</h3>
                            <div style={{ display: 'flex', gap: '20px', marginTop: '10px', color: 'var(--text-muted)' }}>
                                <span><Calendar size={16} /> {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}</span>
                                <span><MapPin size={16} /> {trip.stops.length} Stops</span>
                            </div>
                            <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>{trip.description}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => navigate(`/itinerary/${trip._id}`)} className="btn glass" style={{ padding: '8px 12px' }}><Eye size={18} /></button>
                            <button onClick={() => navigate(`/builder/${trip._id}`)} className="btn glass" style={{ padding: '8px 12px' }}>Edit</button>
                            <button onClick={() => handleDelete(trip._id)} className="btn glass" style={{ padding: '8px 12px', color: '#ef4444' }}><Trash2 size={18} /></button>
                        </div>
                    </div>
                )) : (
                    <div className="glass" style={{ padding: '60px', textAlign: 'center' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>You haven't planned any trips yet.</p>
                        <button onClick={() => navigate('/create-trip')} className="btn btn-primary" style={{ marginTop: '20px' }}>Start Your First Adventure</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyTrips;
