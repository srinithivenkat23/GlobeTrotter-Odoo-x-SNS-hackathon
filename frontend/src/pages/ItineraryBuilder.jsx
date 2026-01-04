import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2, MapPin, Activity, DollarSign, Wand2 } from 'lucide-react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

const ItineraryBuilder = () => {
    const { id } = useParams();
    const [trip, setTrip] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [activitySearch, setActivitySearch] = useState('');
    const [activityResults, setActivityResults] = useState([]);
    const [activeStopIndex, setActiveStopIndex] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const navigate = useNavigate();

    const fetchTrip = async () => {
        const res = await axios.get(`http://localhost:5000/api/trips/${id}`);
        setTrip(res.data);
    };

    useEffect(() => {
        fetchTrip();
        socket.emit('join-trip', id);
        socket.on('trip-refetch', fetchTrip);
        return () => socket.off('trip-refetch');
    }, [id]);

    const handleCitySearch = async () => {
        const res = await axios.get(`http://localhost:5000/api/search/cities?q=${searchTerm}`);
        setSearchResults(res.data);
    };

    const handleActivitySearch = async () => {
        const res = await axios.get(`http://localhost:5000/api/search/activities?q=${activitySearch}`);
        setActivityResults(res.data);
    };

    const addStop = async (cityName) => {
        const newStop = { city: cityName, activities: [] };
        const updatedTrip = { ...trip, stops: [...trip.stops, newStop] };
        const res = await axios.put(`http://localhost:5000/api/trips/${id}`, updatedTrip);
        setTrip(res.data);
        socket.emit('trip-update', id);
        setSearchTerm('');
        setSearchResults([]);
    };

    const removeStop = async (index) => {
        const updatedStops = trip.stops.filter((_, i) => i !== index);
        const res = await axios.put(`http://localhost:5000/api/trips/${id}`, { ...trip, stops: updatedStops });
        setTrip(res.data);
        socket.emit('trip-update', id);
    };

    const generateAISuggestions = async (index) => {
        const stop = trip.stops[index];
        setIsGenerating(true);
        try {
            const res = await axios.post('http://localhost:5000/api/trips/generate-ai', {
                city: stop.city,
                prompt: `Suggest the best experiences for ${stop.city}`
            });

            const updatedStops = [...trip.stops];
            // Merging AI activities into current stop
            const aiStop = res.data.stops[0];
            updatedStops[index] = {
                ...updatedStops[index],
                activities: [...updatedStops[index].activities, ...aiStop.activities]
            };

            const updatedTrip = {
                ...trip,
                stops: updatedStops,
                packingList: trip.packingList?.length > 0 ? trip.packingList : res.data.packingList
            };
            const finalRes = await axios.put(`http://localhost:5000/api/trips/${id}`, updatedTrip);
            setTrip(finalRes.data);
            socket.emit('trip-update', id);
        } catch (err) {
            console.error(err);
        } finally {
            setIsGenerating(false);
        }
    };

    const moveStop = async (index, direction) => {
        const updatedStops = [...trip.stops];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= updatedStops.length) return;

        const temp = updatedStops[index];
        updatedStops[index] = updatedStops[newIndex];
        updatedStops[newIndex] = temp;

        const res = await axios.put(`http://localhost:5000/api/trips/${id}`, { ...trip, stops: updatedStops });
        setTrip(res.data);
        socket.emit('trip-update', id);
    };

    const selectActivity = async (act) => {
        const updatedStops = [...trip.stops];
        updatedStops[activeStopIndex].activities.push(act);
        const res = await axios.put(`http://localhost:5000/api/trips/${id}`, { ...trip, stops: updatedStops });
        setTrip(res.data);
        socket.emit('trip-update', id);
        setActiveStopIndex(null);
    };

    const categories = ['All', 'Sightseeing', 'Food', 'Adventure', 'Culture'];
    const [selectedCategory, setSelectedCategory] = useState('All');

    if (!trip) return <div className="container" style={{ padding: '100px', textAlign: 'center' }}><h2>Loading Trip Builder...</h2></div>;

    const filteredActivities = activityResults.filter(act =>
        selectedCategory === 'All' || act.category === selectedCategory
    );

    return (
        <div className="container animate-fade" style={{ padding: '40px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem' }}>Building: {trip.name}</h1>
                    <p style={{ color: 'var(--text-muted)' }}>{trip.description}</p>
                </div>
                <div className="glass" style={{ padding: '15px 30px', textAlign: 'right', border: '1px solid var(--secondary)' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '5px' }}>Estimated Budget</p>
                    <h2 style={{ color: 'var(--secondary)', fontSize: '2rem' }}>${trip.totalBudget || 0}</h2>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '40px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                    {trip.stops.map((stop, sIdx) => (
                        <div key={sIdx} className="glass" style={{ padding: '30px', position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                    <div style={{ width: '45px', height: '45px', background: 'var(--primary)', borderRadius: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                        <button onClick={() => moveStop(sIdx, 'up')} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: 0, height: '12px' }}>▲</button>
                                        <span style={{ fontSize: '1rem', fontWeight: 'bold' }}>{sIdx + 1}</span>
                                        <button onClick={() => moveStop(sIdx, 'down')} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: 0, height: '12px' }}>▼</button>
                                    </div>
                                    <h2 style={{ margin: 0 }}>{stop.city}</h2>
                                    <button
                                        onClick={() => generateAISuggestions(sIdx)}
                                        className="btn"
                                        style={{
                                            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                            color: 'white',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            opacity: isGenerating ? 0.7 : 1
                                        }}
                                        disabled={isGenerating}
                                    >
                                        <Wand2 size={12} /> {isGenerating ? 'Generating...' : 'Magic AI'}
                                    </button>
                                </div>
                                <button onClick={() => removeStop(sIdx)} className="btn" style={{ color: '#ef4444', padding: '10px' }}><Trash2 size={22} /></button>
                            </div>

                            <div style={{ paddingLeft: '65px' }}>
                                <div style={{ borderLeft: '2px solid rgba(255,255,255,0.05)', paddingLeft: '30px' }}>
                                    {stop.activities.map((act, aIdx) => (
                                        <div key={aIdx} className="glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', padding: '15px', background: 'rgba(255,255,255,0.02)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <Activity size={18} color="var(--primary)" />
                                                <span style={{ fontWeight: '500' }}>{act.name}</span>
                                            </div>
                                            <span style={{ fontWeight: '600', color: 'var(--secondary)' }}>${act.cost}</span>
                                        </div>
                                    ))}

                                    <button
                                        onClick={() => { setActiveStopIndex(sIdx); setActivitySearch(''); setSelectedCategory('All'); }}
                                        className="btn"
                                        style={{ background: 'var(--glass-bg)', fontSize: '0.95rem', marginTop: '10px', width: '100%', border: '1px dashed var(--glass-border)', padding: '15px' }}
                                    >
                                        + Add Activity to {stop.city}
                                    </button>
                                </div>
                            </div>

                            {activeStopIndex === sIdx && (
                                <div className="glass animate-fade" style={{ position: 'absolute', top: '100%', left: '0', right: '0', zIndex: 10, marginTop: '10px', padding: '20px', background: 'var(--bg-dark)', border: '1px solid var(--primary)' }}>
                                    <div style={{ marginBottom: '15px' }}>
                                        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                            <input
                                                autoFocus
                                                value={activitySearch}
                                                onChange={(e) => setActivitySearch(e.target.value)}
                                                placeholder="Search activities..."
                                                onKeyPress={(e) => e.key === 'Enter' && handleActivitySearch()}
                                                style={{ marginBottom: 0 }}
                                            />
                                            <button onClick={handleActivitySearch} className="btn btn-primary">Search</button>
                                            <button onClick={() => setActiveStopIndex(null)} className="btn glass">Cancel</button>
                                        </div>
                                        <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '5px' }}>
                                            {categories.map(cat => (
                                                <button
                                                    key={cat}
                                                    onClick={() => setSelectedCategory(cat)}
                                                    style={{
                                                        padding: '4px 12px',
                                                        borderRadius: '15px',
                                                        fontSize: '0.8rem',
                                                        background: selectedCategory === cat ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                                        border: '1px solid ' + (selectedCategory === cat ? 'var(--primary)' : 'rgba(255,255,255,0.1)'),
                                                        color: 'white',
                                                        whiteSpace: 'nowrap',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    {cat}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                                        {filteredActivities.map((act, idx) => (
                                            <div key={idx} className="glass" style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => selectActivity(act)}>
                                                <div>
                                                    <div style={{ fontSize: '0.9rem' }}>{act.name}</div>
                                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{act.category}</div>
                                                </div>
                                                <span style={{ color: 'var(--secondary)' }}>${act.cost}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="glass" style={{ padding: '30px', height: 'fit-content', position: 'sticky', top: '100px' }}>
                    <h3 style={{ marginBottom: '25px' }}>Add a Destination</h3>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                        <input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Where to next?"
                            onKeyPress={(e) => e.key === 'Enter' && handleCitySearch()}
                            style={{ marginBottom: 0 }}
                        />
                        <button onClick={handleCitySearch} className="btn btn-primary">Add</button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '400px', overflowY: 'auto' }}>
                        {searchResults.map((city, idx) => (
                            <div key={idx} className="glass" style={{ padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.03)' }}>
                                <div>
                                    <p style={{ margin: 0, fontWeight: '600' }}>{city.name}</p>
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{city.country}</span>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--primary)', background: 'rgba(79, 70, 229, 0.1)', padding: '1px 6px', borderRadius: '4px' }}>{city.costIndex}</span>
                                    </div>
                                </div>
                                <button onClick={() => addStop(city.name)} className="btn btn-primary" style={{ padding: '8px' }}><Plus size={20} /></button>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={() => navigate(`/itinerary/${id}`)}
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '40px', padding: '18px', fontSize: '1.1rem', background: 'var(--secondary)' }}
                    >
                        Finish & View Plan
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ItineraryBuilder;
