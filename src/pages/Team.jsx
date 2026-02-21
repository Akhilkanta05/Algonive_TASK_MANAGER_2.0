import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, MoreVertical, Shield, UserPlus, X, Trash2 } from 'lucide-react';

const DEFAULT_MEMBERS = [
    { id: 1, name: 'John Doe', role: 'Project Manager', email: 'john@velocity.com', status: 'Online', avatar: 'JD' },
    { id: 2, name: 'Alex Rivera', role: 'Full Stack Developer', email: 'alex@velocity.com', status: 'Away', avatar: 'AR' },
    { id: 3, name: 'Sarah Chen', role: 'UI/UX Designer', email: 'sarah@velocity.com', status: 'In Meeting', avatar: 'SC' },
    { id: 4, name: 'Michael Ross', role: 'Backend Engineer', email: 'michael@velocity.com', status: 'Online', avatar: 'MR' },
];

const Team = () => {
    const navigate = useNavigate();
    const [members, setMembers] = useState(() => {
        try {
            const saved = localStorage.getItem('velocity_team');
            return saved ? JSON.parse(saved) : DEFAULT_MEMBERS;
        } catch (e) {
            console.error("Failed to parse team members", e);
            return DEFAULT_MEMBERS;
        }
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newMember, setNewMember] = useState({
        name: '',
        role: '',
        email: '',
        status: 'Online'
    });

    useEffect(() => {
        localStorage.setItem('velocity_team', JSON.stringify(members));
    }, [members]);

    useEffect(() => {
        const handleStorage = () => {
            try {
                const saved = localStorage.getItem('velocity_team');
                if (saved) setMembers(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse storage update", e);
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    const handleAddMember = (e) => {
        e.preventDefault();
        const initials = newMember.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);

        const member = {
            ...newMember,
            id: Date.now(),
            avatar: initials || 'UN'
        };

        setMembers([...members, member]);
        setIsModalOpen(false);
        setNewMember({ name: '', role: '', email: '', status: 'Online' });
    };

    const deleteMember = (id) => {
        if (window.confirm('Are you sure you want to remove this team member?')) {
            setMembers(members.filter(m => m.id !== id));
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Team Members</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage your team and their roles within the project.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <UserPlus size={18} />
                    Add Member
                </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <AnimatePresence>
                    {members.map((member, i) => (
                        <motion.div
                            key={member.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-card"
                            style={{ padding: '1.5rem', position: 'relative' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '1rem',
                                        background: 'linear-gradient(135deg, var(--primary), var(--primary-violet))',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.25rem',
                                        fontWeight: 700,
                                        color: 'white'
                                    }}>
                                        {member.avatar}
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.125rem' }}>{member.name}</h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                                            <Shield size={14} style={{ color: 'var(--primary)' }} />
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>{member.role}</span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => deleteMember(member.id)}
                                    style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', opacity: 0.6 }}
                                    title="Remove Member"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    <Mail size={16} />
                                    {member.email}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    <div style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        background: member.status === 'Online' ? 'var(--accent-teal)' : member.status === 'Away' ? 'var(--accent-amber)' : 'var(--accent-rose)'
                                    }} />
                                    {member.status}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button
                                    onClick={() => navigate('/tasks', { state: { assigneeFilter: member.name } })}
                                    style={{ flex: 1, padding: '0.5rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', borderRadius: '0.5rem', color: 'white', fontSize: '0.875rem', cursor: 'pointer' }}
                                >
                                    View Tasks
                                </button>
                                <button style={{ flex: 1, padding: '0.5rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', borderRadius: '0.5rem', color: 'white', fontSize: '0.875rem', cursor: 'pointer' }}>
                                    Message
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Add Member Modal */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 100,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem'
                }}>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={() => setIsModalOpen(false)}
                        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        className="glass-card"
                        style={{ width: '100%', maxWidth: '450px', padding: '2rem', position: 'relative', zIndex: 101 }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.5rem' }}>Add New Team Member</h2>
                            <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleAddMember} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Full Name</label>
                                <input
                                    required
                                    type="text"
                                    className="input-field"
                                    placeholder="e.g. Jane Smith"
                                    value={newMember.name}
                                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Role</label>
                                <input
                                    required
                                    type="text"
                                    className="input-field"
                                    placeholder="e.g. Lead Developer"
                                    value={newMember.role}
                                    onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Email Address</label>
                                <input
                                    required
                                    type="email"
                                    className="input-field"
                                    placeholder="jane@velocity.com"
                                    value={newMember.email}
                                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Initial Status</label>
                                <select
                                    className="input-field"
                                    value={newMember.status}
                                    onChange={(e) => setNewMember({ ...newMember, status: e.target.value })}
                                >
                                    <option value="Online">Online</option>
                                    <option value="Away">Away</option>
                                    <option value="In Meeting">In Meeting</option>
                                    <option value="Offline">Offline</option>
                                </select>
                            </div>
                            <button type="submit" className="btn-primary" style={{ marginTop: '1rem', padding: '1rem' }}>
                                Add Team Member
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Team;
