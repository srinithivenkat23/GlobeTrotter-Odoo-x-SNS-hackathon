import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateTrip = () => {
    const navigate = useNavigate();
    const cityFromState = useNavigate()?.state?.city || '';
    const [formData, setFormData] = useState({
        name: cityFromState ? `My Trip to ${cityFromState}` : '',
        description: '',
        startDate: '',
        endDate: '',
        coverPhoto: ''
    });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/trips', formData);
            navigate(`/builder/${res.data._id}`);
        } catch (err) {
            alert('Failed to create trip');
        }
    };

    return (
        <div className="container animate-fade" style={{ padding: '40px 0' }}>
            <div className="glass" style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
                <h2 style={{ marginBottom: '30px' }}>Plan a New Journey</h2>
                <form onSubmit={handleSubmit}>
                    <label>Trip Name</label>
                    <input name="name" placeholder="e.g. Summer in Europe" onChange={handleChange} required />

                    <label>Description</label>
                    <textarea name="description" placeholder="What's this trip about?" onChange={handleChange} style={{ height: '100px', marginBottom: '15px' }}></textarea>

                    <div style={{ display: 'flex', gap: '15px' }}>
                        <div style={{ flex: 1 }}>
                            <label>Start Date</label>
                            <input type="date" name="startDate" onChange={handleChange} required />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label>End Date</label>
                            <input type="date" name="endDate" onChange={handleChange} required />
                        </div>
                    </div>

                    <label>Cover Photo URL (Optional)</label>
                    <input name="coverPhoto" placeholder="https://..." onChange={handleChange} />

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px', fontSize: '1.1rem' }}>
                        Start Building Itinerary
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateTrip;
