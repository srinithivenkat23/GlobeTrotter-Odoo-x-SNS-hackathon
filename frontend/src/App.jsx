import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import CreateTrip from './pages/CreateTrip';
import MyTrips from './pages/MyTrips';
import JoinTrip from './pages/JoinTrip';
import ItineraryBuilder from './pages/ItineraryBuilder';
import ItineraryView from './pages/ItineraryView';
import Profile from './pages/Profile';
import Explore from './pages/Explore';
import Admin from './pages/Admin';
import TripCalendar from './pages/TripCalendar';
import './styles/main.css';
import { LanguageProvider } from './context/LanguageContext';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user ? children : <Navigate to="/login" />;
};

const App = () => {
    const [isLight, setIsLight] = useState(localStorage.getItem('theme') === 'light');

    const toggleTheme = () => {
        setIsLight(!isLight);
        localStorage.setItem('theme', !isLight ? 'light' : 'dark');
    };

    useEffect(() => {
        if (isLight) {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }
    }, [isLight]);

    return (
        <LanguageProvider>
            <Router>
                <AuthProvider>
                    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                        <Navbar toggleTheme={toggleTheme} isLight={isLight} />
                        <div style={{ flex: 1 }}>
                            <Routes>
                                <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/signup" element={<Signup />} />
                                <Route path="/create-trip" element={<PrivateRoute><CreateTrip /></PrivateRoute>} />
                                <Route path="/my-trips" element={<PrivateRoute><MyTrips /></PrivateRoute>} />
                                <Route path="/join-trip/:id" element={<JoinTrip />} />
                                <Route path="/builder/:id" element={<PrivateRoute><ItineraryBuilder /></PrivateRoute>} />
                                <Route path="/itinerary/:id" element={<ItineraryView />} />
                                <Route path="/calendar/:id" element={<PrivateRoute><TripCalendar /></PrivateRoute>} />
                                <Route path="/explore" element={<Explore />} />
                                <Route path="/admin" element={<PrivateRoute><Admin /></PrivateRoute>} />
                                <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                            </Routes>
                        </div>
                    </div>
                </AuthProvider>
            </Router>
        </LanguageProvider>
    );
}

export default App;
