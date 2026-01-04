import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Mail, MapPin, Phone, Settings, Globe } from 'lucide-react';

const Profile = () => {
    const { user, logout } = useAuth();
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedProfile, setEditedProfile] = useState({});

    const fetchProfile = async () => {
        const res = await axios.get('http://localhost:5000/api/auth/profile');
        setProfile(res.data);
        setEditedProfile(res.data);
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleSave = async () => {
        try {
            await axios.put('http://localhost:5000/api/auth/profile', editedProfile);
            setProfile(editedProfile);
            setIsEditing(false);
            alert('Profile updated successfully!');
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm('Are you absolutely sure? This will delete all your trips and data forever.')) {
            try {
                await axios.delete('http://localhost:5000/api/auth/profile');
                logout();
            } catch (err) {
                console.error(err);
            }
        }
    };

    if (!profile) return <div className="container" style={{ padding: '100px', textAlign: 'center' }}><h2>Loading profile...</h2></div>;

    const savedDestinations = ['Paris', 'Santorini', 'Kyoto', 'Bali', 'London'];

    return (
        <div className="container animate-fade" style={{ padding: '40px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '40px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="glass" style={{ padding: '40px', textAlign: 'center' }}>
                        <div style={{ width: '150px', height: '150px', borderRadius: '50%', background: 'var(--primary)', margin: '0 auto 20px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '3rem', fontWeight: 'bold', boxShadow: '0 0 20px var(--primary)' }}>
                            {profile.firstName[0]}{profile.lastName[0]}
                        </div>
                        {isEditing ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
                                <input value={editedProfile.firstName} onChange={(e) => setEditedProfile({ ...editedProfile, firstName: e.target.value })} placeholder="First Name" />
                                <input value={editedProfile.lastName} onChange={(e) => setEditedProfile({ ...editedProfile, lastName: e.target.value })} placeholder="Last Name" />
                            </div>
                        ) : (
                            <h2>{profile.firstName} {profile.lastName}</h2>
                        )}
                        <p style={{ color: 'var(--text-muted)' }}>{profile.city}, {profile.country}</p>
                        {isEditing ? (
                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                                <button onClick={handleSave} className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                                <button onClick={() => setIsEditing(false)} className="btn glass" style={{ flex: 1 }}>Cancel</button>
                            </div>
                        ) : (
                            <button onClick={() => setIsEditing(true)} className="btn btn-primary" style={{ marginTop: '20px', width: '100%' }}>Edit Profile</button>
                        )}
                        <button onClick={logout} className="btn glass" style={{ marginTop: '15px', width: '100%' }}>Logout</button>
                    </div>

                    <div className="glass" style={{ padding: '25px' }}>
                        <h3 style={{ marginBottom: '20px' }}>Settings</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.9rem' }}>Language</span>
                                <select
                                    className="glass"
                                    style={{ padding: '5px 10px', border: '1px solid var(--glass-border)', color: 'white', background: 'transparent', borderRadius: '8px' }}
                                    value={profile.preferences?.language || 'en'}
                                    onChange={(e) => setEditedProfile({ ...editedProfile, preferences: { ...editedProfile.preferences, language: e.target.value } })}
                                    disabled={!isEditing}
                                >
                                    <option value="en" style={{ background: 'var(--bg-dark)' }}>English</option>
                                    <option value="fr" style={{ background: 'var(--bg-dark)' }}>French</option>
                                    <option value="es" style={{ background: 'var(--bg-dark)' }}>Spanish</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '0.9rem' }}>Dark Mode</span>
                                <span style={{ color: 'var(--secondary)', fontSize: '0.9rem' }}>Active</span>
                            </div>
                            <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '5px 0' }} />
                            <button onClick={handleDeleteAccount} className="btn" style={{ color: '#ef4444', padding: 0, textAlign: 'left', background: 'transparent', fontSize: '0.85rem' }}>✕ Delete Account</button>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '25px' }}>Member Details</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <Mail size={20} color="var(--primary)" />
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Email Address</p>
                                    <p style={{ margin: 0, fontWeight: '500' }}>{profile.email}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <Phone size={20} color="var(--primary)" />
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Contact</p>
                                    {isEditing ? <input value={editedProfile.phoneNumber || ''} onChange={(e) => setEditedProfile({ ...editedProfile, phoneNumber: e.target.value })} style={{ marginBottom: 0, height: '35px' }} /> : <p style={{ margin: 0 }}>{profile.phoneNumber || 'Add Number'}</p>}
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <MapPin size={20} color="var(--primary)" />
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Base Location</p>
                                    {isEditing ? <input value={editedProfile.city || ''} onChange={(e) => setEditedProfile({ ...editedProfile, city: e.target.value })} style={{ marginBottom: 0, height: '35px' }} /> : <p style={{ margin: 0 }}>{profile.city}, {profile.country}</p>}
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <Globe size={20} color="var(--primary)" />
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Travel Style</p>
                                    <p style={{ margin: 0 }}>Cultural Discovery</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px' }}>Saved Destinations</h3>
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            {savedDestinations.map(dest => (
                                <div key={dest} className="glass" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                                    <MapPin size={14} color="var(--secondary)" /> {dest}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '30px', background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(16, 185, 129, 0.1))' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3>GlobeTrotter Premium</h3>
                                <p style={{ margin: '10px 0 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Unlock AI-powered activity suggestions and unlimited sharing.</p>
                            </div>
                            <button className="btn btn-primary" style={{ padding: '12px 25px' }}>Upgrade Now</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
