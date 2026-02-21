import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle, Clock, AlertCircle, Search, Filter, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TaskModal from '../components/TaskModal';
import { isPast, parseISO } from 'date-fns';

const MOCK_TASKS = [
    { id: 1, title: 'Design System Update', assignee: 'Alex Rivera', status: 'In Progress', priority: 'High', dueDate: '2024-02-15' },
    { id: 2, title: 'API Integration', assignee: 'Sarah Chen', status: 'Pending', priority: 'Critical', dueDate: '2024-02-10' },
    { id: 3, title: 'Client Feedback Review', assignee: 'John Doe', status: 'Completed', priority: 'Medium', dueDate: '2024-02-05' },
    { id: 4, title: 'Mobile Responsiveness', assignee: 'Alex Rivera', status: 'In Progress', priority: 'High', dueDate: '2024-02-20' },
];

const Dashboard = () => {
    const [tasks, setTasks] = useState(() => {
        try {
            const saved = localStorage.getItem('velocity_tasks');
            return saved ? (JSON.parse(saved) || MOCK_TASKS) : MOCK_TASKS;
        } catch (e) {
            return MOCK_TASKS;
        }
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        localStorage.setItem('velocity_tasks', JSON.stringify(tasks));
    }, [tasks]);

    const addTask = (newTask) => {
        setTasks([newTask, ...tasks]);
        if (newTask.priority === 'Critical') {
            setNotifications(prev => [...prev, { id: Date.now(), text: `New critical task: ${newTask.title}` }]);
        }
    };

    const deleteTask = (id) => {
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const updateTaskStatus = (id) => {
        setTasks(prev => prev.map(task => {
            if (task.id === id) {
                const currentStatus = task.status || (task.completed ? 'Completed' : 'Pending');
                let nextStatus;
                if (currentStatus === 'Pending') nextStatus = 'In Progress';
                else if (currentStatus === 'In Progress') nextStatus = 'Completed';
                else nextStatus = 'Pending';

                return {
                    ...task,
                    status: nextStatus,
                    completed: nextStatus === 'Completed'
                };
            }
            return task;
        }));
    };

    const stats = [
        { label: 'Total Tasks', value: tasks.length, icon: <div style={{ color: 'var(--primary)' }}><CheckCircle /></div> },
        { label: 'In Progress', value: tasks.filter(t => (t.status === 'In Progress')).length, icon: <div style={{ color: 'var(--accent-amber)' }}><Clock /></div> },
        { label: 'Pending', value: tasks.filter(t => (t.status === 'Pending' || !t.status)).length, icon: <div style={{ color: 'var(--accent-rose)' }}><AlertCircle /></div> },
        { label: 'Overdue', value: tasks.filter(t => t.status !== 'Completed' && !t.completed && isPast(parseISO(t.dueDate))).length, icon: <div style={{ color: 'var(--accent-rose)' }}><AlertCircle fill="rgba(244, 63, 94, 0.2)" /></div> },
    ];

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Completed': return <span className="badge badge-completed">Completed</span>;
            case 'In Progress': return <span className="badge badge-progress">In Progress</span>;
            default: return <span className="badge badge-pending">Pending</span>;
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Team Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Keep track of your team's progress and upcoming deadlines.</p>
                </div>
                <button className="btn-primary" onClick={() => setIsModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={20} />
                    New Task
                </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card"
                        style={{ padding: '1.5rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem' }}>
                                {stat.icon}
                            </div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-teal)' }}>+12%</span>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>{stat.label}</p>
                        <h3 style={{ fontSize: '1.75rem' }}>{stat.value}</h3>
                    </motion.div>
                ))}
            </div>

            <div className="glass-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.25rem' }}>Active Tasks</h2>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div style={{ position: 'relative' }}>
                            <Search style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                            <input
                                type="text"
                                className="input-field"
                                style={{ width: '240px', paddingLeft: '2.5rem', fontSize: '0.875rem' }}
                                placeholder="Search tasks..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <select
                            className="input-field"
                            style={{ width: 'auto', fontSize: '0.875rem' }}
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Task Name</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Assignee</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Status</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Due Date</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Priority</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence>
                                {tasks
                                    .filter(t => t && t.title && t.title.toLowerCase().includes(searchTerm.toLowerCase()))
                                    .filter(t => {
                                        if (filterStatus === 'All') return true;
                                        const effectiveStatus = t.status || (t.completed ? 'Completed' : 'Pending');
                                        return effectiveStatus === filterStatus;
                                    })
                                    .map((task) => (
                                        <motion.tr
                                            key={task.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            style={{ borderBottom: '1px solid var(--card-border)' }}
                                            whileHover={{ background: 'rgba(255,255,255,0.02)' }}
                                        >
                                            <td style={{ padding: '1.25rem 1rem', fontWeight: 500 }}>{task.title}</td>
                                            <td style={{ padding: '1.25rem 1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'linear-gradient(45deg, var(--primary), var(--accent-teal))', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                                        {task.assignee.split(' ').map(n => n[0]).join('')}
                                                    </div>
                                                    {task.assignee}
                                                </div>
                                            </td>
                                            <td style={{ padding: '1.25rem 1rem' }}>
                                                <div onClick={() => updateTaskStatus(task.id)} style={{ cursor: 'pointer' }}>
                                                    {getStatusBadge(task.status)}
                                                </div>
                                            </td>
                                            <td style={{
                                                padding: '1.25rem 1rem',
                                                color: isPast(parseISO(task.dueDate)) && task.status !== 'Completed' ? 'var(--accent-rose)' : 'var(--text-muted)',
                                                fontWeight: isPast(parseISO(task.dueDate)) && task.status !== 'Completed' ? 600 : 400
                                            }}>
                                                {task.dueDate}
                                                {isPast(parseISO(task.dueDate)) && task.status !== 'Completed' && (
                                                    <div style={{ fontSize: '0.65rem', marginTop: '0.25rem' }}>OVERDUE</div>
                                                )}
                                            </td>
                                            <td style={{ padding: '1.25rem 1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <span style={{
                                                        color: task.priority === 'Critical' ? 'var(--accent-rose)' : task.priority === 'High' ? 'var(--accent-amber)' : 'var(--text-muted)',
                                                        fontSize: '0.875rem',
                                                        fontWeight: 600
                                                    }}>
                                                        {task.priority}
                                                    </span>
                                                    <button
                                                        onClick={() => deleteTask(task.id)}
                                                        style={{
                                                            marginLeft: 'auto',
                                                            background: 'transparent',
                                                            border: 'none',
                                                            color: 'transparent',
                                                            cursor: 'pointer',
                                                            transition: 'color 0.2s'
                                                        }}
                                                        className="delete-btn"
                                                    >
                                                        <Plus size={14} style={{ transform: 'rotate(45deg)', color: 'var(--accent-rose)' }} />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>
            <TaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={addTask}
            />

            {/* Notifications Toast */}
            <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', zIndex: 100 }}>
                <AnimatePresence>
                    {notifications.map(n => (
                        <motion.div
                            key={n.id}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={() => removeNotification(n.id)}
                            style={{
                                background: 'var(--primary)',
                                color: 'white',
                                padding: '1rem 1.5rem',
                                borderRadius: '0.75rem',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                cursor: 'pointer'
                            }}
                        >
                            <Bell size={18} />
                            <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{n.text}</span>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Dashboard;
