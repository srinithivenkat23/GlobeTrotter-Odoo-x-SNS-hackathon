import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Users, CheckCircle, XCircle, ArrowRight } from 'lucide-react';

const JoinTrip = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [status, setStatus] = useState('joining'); // joining, success, error
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!user) {
            navigate(`/login?redirect=/join-trip/${id}`);
            return;
        }

        const joinTrip = async () => {
            try {
                await axios.post(`http://localhost:5000/api/trips/${id}/join`);
                setStatus('success');
            } catch (err) {
                setStatus('error');
                setMessage(err.response?.data?.message || 'Failed to join trip');
            }
        };

        joinTrip();
    }, [id, user, navigate]);

    return (
        <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass" style={{ padding: '60px', textAlign: 'center', maxWidth: '500px', width: '100%' }}>
                {status === 'joining' && (
                    <div className="animate-pulse">
                        <Users size={60} color="var(--primary)" style={{ marginBottom: '30px' }} />
                        <h2>Joining Trip...</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Placing you in the collaborative room.</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="animate-fade">
                        <CheckCircle size={60} color="#10b981" style={{ marginBottom: '30px' }} />
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>You're In!</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>You have been added as a collaborator to this trip.</p>
                        <button
                            onClick={() => navigate(`/builder/${id}`)}
                            className="btn btn-primary"
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', justifyContent: 'center', padding: '15px' }}
                        >
                            Open Itinerary Manager <ArrowRight size={20} />
                        </button>
                    </div>
                )}

                {status === 'error' && (
                    <div className="animate-fade">
                        <XCircle size={60} color="#ef4444" style={{ marginBottom: '30px' }} />
                        <h2 style={{ marginBottom: '10px' }}>Oops!</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>{message}</p>
                        <button onClick={() => navigate('/dashboard')} className="btn glass" style={{ width: '100%' }}>Return to Dashboard</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default JoinTrip;
