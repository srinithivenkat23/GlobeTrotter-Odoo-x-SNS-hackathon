import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, LogOut, User as UserIcon, Sun, Moon, Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Navbar = ({ toggleTheme, isLight }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { lang, setLang, t } = useLanguage();

    return (
        <nav className="glass" style={{ margin: '20px', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: '20px', zIndex: 1000 }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', color: 'white', fontSize: '1.6rem', fontWeight: 'bold' }}>
                <img src="/assets/logo.png" alt="Logo" style={{ height: '45px', width: 'auto' }} />
                GlobeTrotter
            </Link>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div className="glass" style={{ display: 'flex', padding: '5px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <button onClick={() => setLang('en')} style={{ background: lang === 'en' ? 'var(--primary)' : 'transparent', border: 'none', color: 'white', padding: '5px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem' }}>EN</button>
                    <button onClick={() => setLang('es')} style={{ background: lang === 'es' ? 'var(--primary)' : 'transparent', border: 'none', color: 'white', padding: '5px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem' }}>ES</button>
                </div>
                {user ? (
                    <>
                        <Link to="/explore" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: '500' }}>{t('explore')}</Link>
                        <Link to="/my-trips" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: '500' }}>{t('my_trips')}</Link>
                        <Link to="/admin" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: '500' }}>{t('admin')}</Link>
                        <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'var(--text-main)' }}>
                            <UserIcon size={20} />
                            {user.firstName}
                        </Link>
                        <button onClick={() => { logout(); navigate('/login'); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <LogOut size={18} /> {t('logout')}
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" style={{ textDecoration: 'none', color: 'var(--text-main)' }}>{t('login')}</Link>
                        <Link to="/signup" className="btn btn-primary" style={{ textDecoration: 'none' }}>{t('signup')}</Link>
                    </>
                )}
                <button
                    onClick={toggleTheme}
                    className="glass"
                    style={{
                        background: 'none',
                        color: 'var(--text-main)',
                        padding: '10px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid var(--glass-border)',
                        transition: 'transform 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'rotate(15deg)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'rotate(0deg)'}
                >
                    {isLight ? <Moon size={20} /> : <Sun size={20} />}
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
