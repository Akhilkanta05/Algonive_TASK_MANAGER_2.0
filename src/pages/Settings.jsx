import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Bell, Shield, Moon, Save, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Settings = () => {
    const { user, updateProfile } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [isSaved, setIsSaved] = useState(false);

    const [notifs, setNotifs] = useState([
        { id: 1, label: 'Email notifications for new tasks', enabled: true },
        { id: 2, label: 'Desktop notifications for deadlines', enabled: true },
        { id: 3, label: 'Weekly progress reports', enabled: false },
    ]);

    const handleSave = (e) => {
        e.preventDefault();
        updateProfile({ name, email });
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    const toggleNotif = (id) => {
        setNotifs(prev => prev.map(n => n.id === id ? { ...n, enabled: !n.enabled } : n));
    };

    const handleResetPassword = () => {
        alert("A password reset link has been sent to your email: " + email);
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '4rem' }}>
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: '2.5rem' }}
            >
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Account Settings</h1>
                <p style={{ color: 'var(--text-muted)' }}>Manage your personal information and preferences.</p>
            </motion.header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* Profile Section */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card"
                    style={{ padding: '2rem' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '0.6rem', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                            <User size={22} />
                        </div>
                        <h2 style={{ fontSize: '1.25rem' }}>Profile Information</h2>
                    </div>

                    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.6rem', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Full Name</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your name"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.6rem', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Email Address</label>
                                <input
                                    type="email"
                                    className="input-field"
                                    value={email}
                                    disabled
                                    style={{ opacity: 0.5, cursor: 'not-allowed', background: 'rgba(255,255,255,0.01)' }}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                            <button
                                type="submit"
                                className="btn-primary"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.6rem',
                                    minWidth: '140px',
                                    justifyContent: 'center',
                                    background: isSaved ? 'var(--accent-teal)' : 'var(--primary)',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                {isSaved ? <Check size={18} /> : <Save size={18} />}
                                {isSaved ? 'Saved!' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </motion.section>

                {/* Notifications Section */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card"
                    style={{ padding: '2rem' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ background: 'rgba(20, 184, 166, 0.1)', padding: '0.6rem', borderRadius: '0.75rem', color: 'var(--accent-teal)' }}>
                            <Bell size={22} />
                        </div>
                        <h2 style={{ fontSize: '1.25rem' }}>Notifications</h2>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {notifs.map((pref) => (
                            <div
                                key={pref.id}
                                onClick={() => toggleNotif(pref.id)}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '1.1rem 1.25rem',
                                    background: 'rgba(255,255,255,0.02)',
                                    borderRadius: '1rem',
                                    cursor: 'pointer',
                                    border: '1px solid transparent',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}
                                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                            >
                                <span style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{pref.label}</span>
                                <div style={{
                                    width: '42px',
                                    height: '22px',
                                    background: pref.enabled ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    position: 'relative',
                                    transition: 'background 0.3s ease'
                                }}>
                                    <div style={{
                                        width: '16px',
                                        height: '16px',
                                        background: 'white',
                                        borderRadius: '50%',
                                        position: 'absolute',
                                        top: '3px',
                                        left: pref.enabled ? '23px' : '3px',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                    }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.section>

                {/* Security Section */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card"
                    style={{ padding: '2rem', border: '1px solid rgba(244, 63, 94, 0.15)' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ background: 'rgba(244, 63, 94, 0.1)', padding: '0.6rem', borderRadius: '0.75rem', color: 'var(--accent-rose)' }}>
                            <Shield size={22} />
                        </div>
                        <h2 style={{ fontSize: '1.25rem' }}>Security</h2>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.8rem', lineHeight: '1.6' }}>
                        Keep your account secure by enabling two-factor authentication or updating your security credentials periodically.
                    </p>
                    <button
                        onClick={handleResetPassword}
                        style={{
                            background: 'rgba(244, 63, 94, 0.08)',
                            border: '1px solid rgba(244, 63, 94, 0.2)',
                            color: 'var(--accent-rose)',
                            padding: '0.8rem 1.8rem',
                            borderRadius: '0.75rem',
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(244, 63, 94, 0.12)';
                            e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(244, 63, 94, 0.08)';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        Reset Password
                    </button>
                </motion.section>
            </div>
        </div>
    );
};

export default Settings;
