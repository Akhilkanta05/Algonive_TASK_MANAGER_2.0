import React, { useState, useEffect, useMemo } from 'react';
import './TaskFlow.css';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const getTaskDueDateTime = (task) => {
    if (!task || !task.dueDate) return new Date(0);
    let dateTimeString = task.dueDate;
    if (task.dueTime) {
        dateTimeString += `T${task.dueTime}`;
    } else {
        dateTimeString += 'T23:59:59';
    }
    return new Date(dateTimeString);
};

const TaskFlow = () => {
    const location = useLocation();
    const { user, logout, updateStatus } = useAuth();
    const [tasks, setTasks] = useState(() => {
        try {
            const saved = localStorage.getItem('velocity_tasks');
            return saved ? (JSON.parse(saved) || []) : [];
        } catch (e) {
            console.error("Failed to parse tasks", e);
            return [];
        }
    });

    const [currentFilter, setCurrentFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [assigneeFilter, setAssigneeFilter] = useState(location.state?.assigneeFilter || null);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [notifications, setNotifications] = useState([]);

    const userStatus = user?.status || 'Online';

    const handleStatusChange = (newStatus) => {
        updateStatus(newStatus);
    };

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: new Date().toISOString().split('T')[0],
        dueTime: '',
        priority: 'medium',
        assignee: ''
    });

    const teamMembers = useMemo(() => {
        try {
            const saved = localStorage.getItem('velocity_team');
            return saved ? JSON.parse(saved) : [
                { id: 1, name: 'John Doe' },
                { id: 2, name: 'Alex Rivera' },
                { id: 3, name: 'Sarah Chen' },
                { id: 4, name: 'Michael Ross' }
            ];
        } catch (e) {
            return [];
        }
    }, []);

    useEffect(() => {
        if (!formData.assignee && teamMembers.length > 0) {
            setFormData(prev => ({ ...prev, assignee: teamMembers[0].name }));
        }
    }, [teamMembers]);

    useEffect(() => {
        localStorage.setItem('velocity_tasks', JSON.stringify(tasks));
    }, [tasks]);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            (tasks || []).forEach(task => {
                if (!task || task.completed) return;
                const due = getTaskDueDateTime(task);
                const diff = due - now;
                const hoursDiff = diff / (1000 * 60 * 60);

                if (hoursDiff > 0 && hoursDiff <= 1) {
                    const lastNotified = localStorage.getItem(`notified_${task.id}`);
                    if (!lastNotified || (now - new Date(lastNotified)) > 3600000) {
                        showNotification('warning', 'Task Reminder', `"${task.title}" is due in ${Math.round(hoursDiff * 60)} minutes`);
                        localStorage.setItem(`notified_${task.id}`, now.toISOString());
                    }
                }
            });
        }, 60000);
        return () => clearInterval(interval);
    }, [tasks]);

    const showNotification = (type, title, message) => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, type, title, message }]);
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 5000);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingTaskId) {
            setTasks(prev => prev.map(t => t.id === editingTaskId ? { ...t, ...formData } : t));
            showNotification('success', 'Task Updated', `"${formData.title}" has been updated`);
        } else {
            const newTask = {
                ...formData,
                id: Date.now().toString(),
                status: 'Pending',
                completed: false,
                createdAt: new Date().toISOString()
            };
            setTasks([newTask, ...tasks]);
            showNotification('success', 'Task Created', `"${newTask.title}" has been added`);
        }
        closeModal();
    };

    const openModal = (task = null) => {
        if (task) {
            setEditingTaskId(task.id);
            setFormData({
                title: task.title,
                description: task.description || '',
                dueDate: task.dueDate,
                dueTime: task.dueTime || '',
                priority: task.priority,
                assignee: task.assignee || 'John Doe'
            });
        } else {
            setEditingTaskId(null);
            setFormData({
                title: '',
                description: '',
                dueDate: new Date().toISOString().split('T')[0],
                dueTime: '',
                priority: 'medium',
                assignee: teamMembers[0]?.name || 'John Doe'
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingTaskId(null);
    };

    const deleteTask = (id) => {
        const task = tasks.find(t => t.id === id);
        if (window.confirm(`Are you sure you want to delete "${task?.title}"?`)) {
            setTasks(prev => prev.filter(t => t.id !== id));
            showNotification('success', 'Task Deleted', `"${task?.title}" has been removed`);
        }
    };

    const toggleComplete = (id) => {
        setTasks(prev => prev.map(t => {
            if (t.id === id) {
                const next = !t.completed;
                showNotification('success', 'Task Updated', `"${t.title}" ${next ? 'completed' : 'marked active'}`);
                return { ...t, completed: next };
            }
            return t;
        }));
    };

    const filteredTasks = useMemo(() => {
        let result = tasks || [];
        const now = new Date();

        if (assigneeFilter) {
            result = result.filter(t => t && t.assignee === assigneeFilter);
        }

        if (currentFilter === 'active') {
            result = result.filter(t => t && !t.completed);
        } else if (currentFilter === 'completed') {
            result = result.filter(t => t && t.completed);
        } else if (currentFilter === 'overdue') {
            result = result.filter(t => t && !t.completed && getTaskDueDateTime(t) < now);
        }

        if (searchQuery) {
            result = result.filter(t =>
                t && (
                    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    t.description.toLowerCase().includes(searchQuery.toLowerCase())
                )
            );
        }
        return result;
    }, [tasks, currentFilter, searchQuery, assigneeFilter]);

    const stats = useMemo(() => ({
        total: (tasks || []).length,
        completed: (tasks || []).filter(t => t && t.completed).length,
        pending: (tasks || []).filter(t => t && !t.completed).length,
        dueSoon: (tasks || []).filter(t => t && !t.completed && (getTaskDueDateTime(t) - new Date()) / 3600000 <= 24 && (getTaskDueDateTime(t) - new Date()) > 0).length
    }), [tasks]);

    return (
        <div className="taskflow-root">
            <div className="bg-gradient"></div>
            <div className="bg-shapes">
                <div className="shape shape-1"></div>
                <div className="shape shape-2"></div>
                <div className="shape shape-3"></div>
            </div>

            <div className="container">
                <header className="header">
                    <div className="header-content">
                        <div className="logo-section">
                            <div className="logo-icon">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 11l3 3L22 4"></path>
                                    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
                                </svg>
                            </div>
                            <h1>Task Manager 2.0</h1>
                        </div>
                        <div className="header-actions">
                            <div className="desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginRight: '0.5rem' }}>
                                <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Welcome, {user?.name}</span>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    background: 'rgba(255,255,255,0.03)',
                                    padding: '4px 12px',
                                    borderRadius: '20px',
                                    border: '1px solid var(--glass-border)'
                                }}>
                                    <div style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        background: userStatus === 'Online' ? '#14b8a6' : userStatus === 'Away' ? '#f59e0b' : '#f43f5e'
                                    }} />
                                    <select
                                        value={userStatus}
                                        onChange={(e) => handleStatusChange(e.target.value)}
                                        className="status-select"
                                    >
                                        <option value="Online">Online</option>
                                        <option value="Away">Away</option>
                                        <option value="In Meeting">In Meeting</option>
                                        <option value="Offline">Offline</option>
                                    </select>
                                </div>
                            </div>
                            <button
                                className="icon-btn"
                                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                title="Toggle Theme"
                            >
                                {theme === 'dark' ? (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="5"></circle>
                                        <line x1="12" y1="1" x2="12" y2="3"></line>
                                        <line x1="12" y1="21" x2="12" y2="23"></line>
                                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                                        <line x1="1" y1="12" x2="3" y2="12"></line>
                                        <line x1="21" y1="12" x2="23" y2="12"></line>
                                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                                    </svg>
                                ) : (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"></path>
                                    </svg>
                                )}
                            </button>
                            <button className="icon-btn" onClick={logout} style={{ marginLeft: '0.5rem' }} title="Logout">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"></path>
                                    <polyline points="16 17 21 12 16 7"></polyline>
                                    <line x1="21" y1="12" x2="9" y2="12"></line>
                                </svg>
                            </button>
                        </div>
                    </div>
                </header>

                <main className="main-content">
                    <section className="stats-section">
                        <StatCard icon="clock" label="Total Tasks" value={stats.total} />
                        <StatCard icon="check" label="Completed" value={stats.completed} type="success" />
                        <StatCard icon="pending" label="Pending" value={stats.pending} type="warning" />
                        <StatCard icon="danger" label="Due Soon" value={stats.dueSoon} type="danger" />
                    </section>

                    <section className="add-task-section">
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <button className="add-task-btn" onClick={() => openModal()} style={{ flex: 1 }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="12" y1="5" x2="12" y2="19"></line>
                                    <line x1="5" y1="12" x2="19" y2="12"></line>
                                </svg>
                                <span>Add New Task</span>
                            </button>
                            {assigneeFilter && (
                                <button
                                    onClick={() => setAssigneeFilter(null)}
                                    style={{ padding: '0.75rem 1.25rem', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.2)', color: 'var(--accent-rose)', borderRadius: '12px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                >
                                    Clear Filter: {assigneeFilter}
                                </button>
                            )}
                        </div>
                    </section>

                    <section className="filters-section">
                        <div className="filter-group">
                            <FilterBtn active={currentFilter === 'all'} label="All Tasks" icon="all" onClick={() => setCurrentFilter('all')} />
                            <FilterBtn active={currentFilter === 'active'} label="Active" icon="active" onClick={() => setCurrentFilter('active')} />
                            <FilterBtn active={currentFilter === 'completed'} label="Completed" icon="completed" onClick={() => setCurrentFilter('completed')} />
                            <FilterBtn active={currentFilter === 'overdue'} label="Overdue" icon="overdue" onClick={() => setCurrentFilter('overdue')} />
                        </div>
                        <div className="search-box">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8"></circle>
                                <path d="m21 21-4.35-4.35"></path>
                            </svg>
                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </section>

                    <section className="tasks-section">
                        <div className="tasks-list">
                            {filteredTasks.map(task => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    onToggle={() => toggleComplete(task.id)}
                                    onEdit={() => openModal(task)}
                                    onDelete={() => deleteTask(task.id)}
                                />
                            ))}
                        </div>
                        {filteredTasks.length === 0 && (
                            <div className="empty-state visible">
                                <div className="empty-icon">
                                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                        <polyline points="9 11 12 14 22 4"></polyline>
                                    </svg>
                                </div>
                                <h2>No tasks found</h2>
                                <p>Create your first task to get started!</p>
                            </div>
                        )}
                    </section>
                </main>
            </div>

            {isModalOpen && (
                <div className="modal active">
                    <div className="modal-overlay" onClick={closeModal}></div>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>{editingTaskId ? 'Edit Task' : 'Add New Task'}</h2>
                            <button className="modal-close" onClick={closeModal}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>
                        <form className="modal-body" onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Task Title *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter task title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    rows="4"
                                    placeholder="Enter task description (optional)"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Due Date *</label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.dueDate}
                                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Due Time</label>
                                    <input
                                        type="time"
                                        value={formData.dueTime}
                                        onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Priority</label>
                                <select
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Assignee</label>
                                <select
                                    value={formData.assignee}
                                    onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                                >
                                    {teamMembers.map(member => (
                                        <option key={member.id} value={member.name}>{member.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{editingTaskId ? 'Update Task' : 'Add Task'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="notification-container">
                {notifications.map(n => (
                    <div key={n.id} className={`notification ${n.type}`}>
                        <div className="notification-icon">
                            {n.type === 'success' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>}
                            {n.type === 'error' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>}
                            {n.type === 'warning' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>}
                        </div>
                        <div className="notification-content">
                            <div className="notification-title">{n.title}</div>
                            <div className="notification-message">{n.message}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, type }) => (
    <div className="stat-card">
        <div className={`stat-icon ${type ? `stat-icon-${type}` : ''}`}>
            {icon === 'clock' && <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>}
            {icon === 'check' && <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>}
            {icon === 'pending' && <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>}
            {icon === 'danger' && <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>}
        </div>
        <div className="stat-info">
            <p className="stat-label">{label}</p>
            <p className="stat-value">{value}</p>
        </div>
    </div>
);

const FilterBtn = ({ active, label, icon, onClick }) => (
    <button className={`filter-btn ${active ? 'active' : ''}`} onClick={onClick}>
        {icon === 'all' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>}
        {icon === 'active' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle></svg>}
        {icon === 'completed' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>}
        {icon === 'overdue' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>}
        <span>{label}</span>
    </button>
);

const TaskCard = ({ task, onToggle, onEdit, onDelete }) => {
    const isOverdue = getTaskDueDateTime(task) < new Date() && !task.completed;

    return (
        <div className={`task-card priority-${task.priority} ${task.completed ? 'completed' : ''}`}>
            <div className="task-header">
                <div className={`task-checkbox ${task.completed ? 'checked' : ''}`} onClick={onToggle}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <div className="task-content">
                    <h3 className="task-title">{task.title}</h3>
                    {task.description && <p className="task-description">{task.description}</p>}
                    <div className="task-meta">
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-primary)' }}>@{task.assignee}</span>
                        <span className={`task-priority ${task.priority}`}>{task.priority}</span>
                        <span className={`task-due ${isOverdue ? 'overdue' : ''}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14, marginRight: 4 }}>
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                            {isOverdue ? 'Overdue' : `${task.dueDate}${task.dueTime ? ` at ${task.dueTime}` : ''}`}
                        </span>
                    </div>
                </div>
                <div className="task-actions">
                    <button className="task-action-btn edit" onClick={onEdit}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button className="task-action-btn delete" onClick={onDelete}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TaskFlow;
