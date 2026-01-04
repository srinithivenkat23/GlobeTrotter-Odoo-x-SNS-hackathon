import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', password: '', city: '', country: '', phoneNumber: ''
    });
    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await signup(formData);
            navigate('/');
        } catch (err) {
            alert(err.response?.data?.message || 'Signup failed');
        }
    };

    return (
        <div className="container animate-fade" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '50px 0' }}>
            <div className="glass" style={{ padding: '40px', width: '100%', maxWidth: '500px' }}>
                <h2 style={{ marginBottom: '20px', textAlign: 'center' }}>Create Account</h2>
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ flex: 1 }}>
                            <label>First Name</label>
                            <input name="firstName" onChange={handleChange} required />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label>Last Name</label>
                            <input name="lastName" onChange={handleChange} required />
                        </div>
                    </div>
                    <label>Email Address</label>
                    <input type="email" name="email" onChange={handleChange} required />
                    <label>Password</label>
                    <input type="password" name="password" onChange={handleChange} required />
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ flex: 1 }}>
                            <label>City</label>
                            <input name="city" onChange={handleChange} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label>Country</label>
                            <input name="country" onChange={handleChange} />
                        </div>
                    </div>
                    <label>Phone Number</label>
                    <input name="phoneNumber" onChange={handleChange} />
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>Register</button>
                </form>
                <p style={{ marginTop: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary)' }}>Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
