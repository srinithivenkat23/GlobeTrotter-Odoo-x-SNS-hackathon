import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement
} from 'chart.js';
import { Users, Map, Activity, TrendingUp, ShieldAlert } from 'lucide-react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement
);

const Admin = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/admin/stats');
                setStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="container" style={{ padding: '100px', textAlign: 'center' }}><h2>Loading Analytics...</h2></div>;

    const barData = {
        labels: stats.tripsByMonth.map(m => m.month),
        datasets: [{
            label: 'Trips Created',
            data: stats.tripsByMonth.map(m => m.count),
            backgroundColor: 'rgba(79, 70, 229, 0.6)',
            borderRadius: 8,
        }]
    };

    return (
        <div className="container animate-fade" style={{ padding: '40px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '40px' }}>
                <ShieldAlert size={32} color="var(--primary)" />
                <h1>Admin Analytics Dashboard</h1>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
                <div className="glass" style={{ padding: '25px', textAlign: 'center' }}>
                    <Users size={24} color="var(--primary)" style={{ marginBottom: '10px' }} />
                    <p style={{ color: 'var(--text-muted)', marginBottom: '5px' }}>Total Users</p>
                    <h2 style={{ fontSize: '2rem' }}>{stats.totalUsers}</h2>
                </div>
                <div className="glass" style={{ padding: '25px', textAlign: 'center' }}>
                    <Map size={24} color="#10b981" style={{ marginBottom: '10px' }} />
                    <p style={{ color: 'var(--text-muted)', marginBottom: '5px' }}>Total Trips</p>
                    <h2 style={{ fontSize: '2rem' }}>{stats.totalTrips}</h2>
                </div>
                <div className="glass" style={{ padding: '25px', textAlign: 'center' }}>
                    <Activity size={24} color="#f59e0b" style={{ marginBottom: '10px' }} />
                    <p style={{ color: 'var(--text-muted)', marginBottom: '5px' }}>Public Plans</p>
                    <h2 style={{ fontSize: '2rem' }}>{stats.publicTrips}</h2>
                </div>
                <div className="glass" style={{ padding: '25px', textAlign: 'center' }}>
                    <TrendingUp size={24} color="#ef4444" style={{ marginBottom: '10px' }} />
                    <p style={{ color: 'var(--text-muted)', marginBottom: '5px' }}>Conversion</p>
                    <h2 style={{ fontSize: '2rem' }}>84%</h2>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                <div className="glass" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '25px' }}>Growth Trend (Trips)</h3>
                    <div style={{ height: '300px' }}>
                        <Bar data={barData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>

                <div className="glass" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '25px' }}>Top Destinatons</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {stats.topCities.map((city, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                                <span style={{ fontWeight: '600' }}>{city}</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{Math.floor(Math.random() * 100) + 50} plans</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;
