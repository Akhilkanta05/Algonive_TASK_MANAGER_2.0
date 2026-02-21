// ============================================
// TASK MANAGER APPLICATION
// ============================================

class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.editingTaskId = null;
        this.reminderInterval = null;

        this.init();
    }

    // ============================================
    // INITIALIZATION
    // ============================================
    init() {
        this.loadTasks();
        this.initEventListeners();
        this.initTheme();
        this.renderTasks();
        this.updateStats();
        this.startReminderCheck();
    }

    initEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Add task button
        document.getElementById('addTaskBtn').addEventListener('click', () => this.openModal());

        // Modal controls
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelBtn').addEventListener('click', () => this.closeModal());
        document.querySelector('.modal-overlay').addEventListener('click', () => this.closeModal());

        // Form submission
        document.getElementById('taskForm').addEventListener('submit', (e) => this.handleSubmit(e));

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilterChange(e));
        });

        // Search input
        document.getElementById('searchInput').addEventListener('input', (e) => this.handleSearch(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.getElementById('taskModal').classList.contains('active')) {
                this.closeModal();
            }
        });
    }

    // ============================================
    // THEME MANAGEMENT
    // ============================================
    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);

        this.showNotification('success', 'Theme Changed', `Switched to ${newTheme} mode`);
    }

    // ============================================
    // LOCAL STORAGE
    // ============================================
    loadTasks() {
        const savedTasks = localStorage.getItem('tasks');
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    // ============================================
    // TASK CRUD OPERATIONS
    // ============================================
    createTask(taskData) {
        const task = {
            id: Date.now().toString(),
            title: taskData.title,
            description: taskData.description,
            dueDate: taskData.dueDate,
            dueTime: taskData.dueTime || '',
            priority: taskData.priority,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();

        this.showNotification('success', 'Task Created', `"${task.title}" has been added successfully`);
    }

    updateTask(taskId, taskData) {
        const taskIndex = this.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = {
                ...this.tasks[taskIndex],
                title: taskData.title,
                description: taskData.description,
                dueDate: taskData.dueDate,
                dueTime: taskData.dueTime || '',
                priority: taskData.priority
            };

            this.saveTasks();
            this.renderTasks();
            this.updateStats();

            this.showNotification('success', 'Task Updated', `"${taskData.title}" has been updated`);
        }
    }

    deleteTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && confirm(`Are you sure you want to delete "${task.title}"?`)) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();

            this.showNotification('success', 'Task Deleted', `"${task.title}" has been removed`);
        }
    }

    toggleTaskComplete(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();

            const status = task.completed ? 'completed' : 'marked as active';
            this.showNotification('success', 'Task Updated', `"${task.title}" ${status}`);
        }
    }

    // ============================================
    // MODAL MANAGEMENT
    // ============================================
    openModal(taskId = null) {
        const modal = document.getElementById('taskModal');
        const modalTitle = document.getElementById('modalTitle');
        const submitBtn = document.getElementById('submitBtn');

        this.editingTaskId = taskId;

        if (taskId) {
            // Edit mode
            const task = this.tasks.find(t => t.id === taskId);
            if (task) {
                modalTitle.textContent = 'Edit Task';
                submitBtn.textContent = 'Update Task';

                document.getElementById('taskTitle').value = task.title;
                document.getElementById('taskDescription').value = task.description || '';
                document.getElementById('taskDueDate').value = task.dueDate;
                document.getElementById('taskDueTime').value = task.dueTime || '';
                document.getElementById('taskPriority').value = task.priority;
            }
        } else {
            // Create mode
            modalTitle.textContent = 'Add New Task';
            submitBtn.textContent = 'Add Task';
            document.getElementById('taskForm').reset();

            // Set default date to today
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('taskDueDate').value = today;
        }

        modal.classList.add('active');
        document.getElementById('taskTitle').focus();
    }

    closeModal() {
        const modal = document.getElementById('taskModal');
        modal.classList.remove('active');
        this.editingTaskId = null;
        document.getElementById('taskForm').reset();
    }

    handleSubmit(e) {
        e.preventDefault();

        const taskData = {
            title: document.getElementById('taskTitle').value.trim(),
            description: document.getElementById('taskDescription').value.trim(),
            dueDate: document.getElementById('taskDueDate').value,
            dueTime: document.getElementById('taskDueTime').value,
            priority: document.getElementById('taskPriority').value
        };

        if (this.editingTaskId) {
            this.updateTask(this.editingTaskId, taskData);
        } else {
            this.createTask(taskData);
        }

        this.closeModal();
    }

    // ============================================
    // FILTERING & SEARCH
    // ============================================
    handleFilterChange(e) {
        const filterBtn = e.currentTarget;
        const filter = filterBtn.getAttribute('data-filter');

        // Update active state
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        filterBtn.classList.add('active');

        this.currentFilter = filter;
        this.renderTasks();
    }

    handleSearch(e) {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderTasks();
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];

        // Apply status filter
        if (this.currentFilter === 'active') {
            filtered = filtered.filter(task => !task.completed);
        } else if (this.currentFilter === 'completed') {
            filtered = filtered.filter(task => task.completed);
        } else if (this.currentFilter === 'overdue') {
            const now = new Date();
            filtered = filtered.filter(task => {
                if (task.completed) return false;
                const dueDateTime = this.getTaskDueDateTime(task);
                return dueDateTime < now;
            });
        }

        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(task =>
                task.title.toLowerCase().includes(this.searchQuery) ||
                (task.description && task.description.toLowerCase().includes(this.searchQuery))
            );
        }

        return filtered;
    }

    // ============================================
    // RENDERING
    // ============================================
    renderTasks() {
        const tasksList = document.getElementById('tasksList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            tasksList.innerHTML = '';
            emptyState.classList.add('visible');
            return;
        }

        emptyState.classList.remove('visible');

        tasksList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');

        // Attach event listeners
        filteredTasks.forEach(task => {
            const taskCard = document.querySelector(`[data-task-id="${task.id}"]`);

            // Checkbox
            taskCard.querySelector('.task-checkbox').addEventListener('click', () => {
                this.toggleTaskComplete(task.id);
            });

            // Edit button
            taskCard.querySelector('.edit').addEventListener('click', () => {
                this.openModal(task.id);
            });

            // Delete button
            taskCard.querySelector('.delete').addEventListener('click', () => {
                this.deleteTask(task.id);
            });
        });
    }

    createTaskHTML(task) {
        const dueDateTime = this.getTaskDueDateTime(task);
        const now = new Date();
        const isOverdue = dueDateTime < now && !task.completed;
        const isDueSoon = this.isDueSoon(task);

        let dueClass = '';
        let dueText = this.formatDueDate(task);

        if (isOverdue) {
            dueClass = 'overdue';
            dueText = 'Overdue';
        } else if (isDueSoon) {
            dueClass = 'due-soon';
        }

        return `
            <div class="task-card priority-${task.priority} ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </div>
                    <div class="task-content">
                        <h3 class="task-title">${this.escapeHTML(task.title)}</h3>
                        ${task.description ? `<p class="task-description">${this.escapeHTML(task.description)}</p>` : ''}
                        <div class="task-meta">
                            <span class="task-priority ${task.priority}">${task.priority}</span>
                            <span class="task-due ${dueClass}">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                    <line x1="16" y1="2" x2="16" y2="6"></line>
                                    <line x1="8" y1="2" x2="8" y2="6"></line>
                                    <line x1="3" y1="10" x2="21" y2="10"></line>
                                </svg>
                                ${dueText}
                            </span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="task-action-btn edit" aria-label="Edit task">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="task-action-btn delete" aria-label="Delete task">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ============================================
    // STATISTICS
    // ============================================
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const dueSoon = this.tasks.filter(t => !t.completed && this.isDueSoon(t)).length;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;
        document.getElementById('dueSoonTasks').textContent = dueSoon;
    }

    // ============================================
    // REMINDER SYSTEM
    // ============================================
    startReminderCheck() {
        // Check for reminders every minute
        this.reminderInterval = setInterval(() => {
            this.checkReminders();
        }, 60000); // 60 seconds

        // Also check immediately
        this.checkReminders();
    }

    checkReminders() {
        const now = new Date();

        this.tasks.forEach(task => {
            if (task.completed) return;

            const dueDateTime = this.getTaskDueDateTime(task);
            const timeDiff = dueDateTime - now;
            const hoursDiff = timeDiff / (1000 * 60 * 60);

            // Check if task is due within the next hour and hasn't been notified recently
            if (hoursDiff > 0 && hoursDiff <= 1) {
                const lastNotified = localStorage.getItem(`notified_${task.id}`);
                const lastNotifiedTime = lastNotified ? new Date(lastNotified) : null;

                // Only notify if we haven't notified in the last hour
                if (!lastNotifiedTime || (now - lastNotifiedTime) > 3600000) {
                    this.showTaskReminder(task, hoursDiff);
                    localStorage.setItem(`notified_${task.id}`, now.toISOString());
                }
            }

            // Also check for overdue tasks
            if (timeDiff < 0) {
                const lastOverdueNotified = localStorage.getItem(`overdue_${task.id}`);
                if (!lastOverdueNotified) {
                    this.showTaskReminder(task, hoursDiff, true);
                    localStorage.setItem(`overdue_${task.id}`, now.toISOString());
                }
            }
        });
    }

    showTaskReminder(task, hoursDiff, isOverdue = false) {
        let message;

        if (isOverdue) {
            message = `"${task.title}" is overdue!`;
        } else {
            const minutes = Math.round(hoursDiff * 60);
            message = `"${task.title}" is due in ${minutes} minutes`;
        }

        this.showNotification(
            isOverdue ? 'error' : 'warning',
            'Task Reminder',
            message
        );

        // Browser notification if permission granted
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('TaskFlow Reminder', {
                body: message,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path></svg>'
            });
        }
    }

    // Request notification permission on first load
    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    getTaskDueDateTime(task) {
        let dateTimeString = task.dueDate;
        if (task.dueTime) {
            dateTimeString += `T${task.dueTime}`;
        } else {
            dateTimeString += 'T23:59:59';
        }
        return new Date(dateTimeString);
    }

    isDueSoon(task) {
        if (task.completed) return false;

        const now = new Date();
        const dueDateTime = this.getTaskDueDateTime(task);
        const timeDiff = dueDateTime - now;
        const hoursDiff = timeDiff / (1000 * 60 * 60);

        // Due within 24 hours
        return hoursDiff > 0 && hoursDiff <= 24;
    }

    formatDueDate(task) {
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Reset time parts for comparison
        const dueDateOnly = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
        const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const tomorrowOnly = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());

        let dateStr;
        if (dueDateOnly.getTime() === todayOnly.getTime()) {
            dateStr = 'Today';
        } else if (dueDateOnly.getTime() === tomorrowOnly.getTime()) {
            dateStr = 'Tomorrow';
        } else {
            dateStr = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }

        if (task.dueTime) {
            const timeStr = new Date(`2000-01-01T${task.dueTime}`).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
            return `${dateStr} at ${timeStr}`;
        }

        return dateStr;
    }

    escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ============================================
    // NOTIFICATIONS
    // ============================================
    showNotification(type, title, message) {
        const container = document.getElementById('notificationContainer');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;

        const icons = {
            success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
            error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
            warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>'
        };

        notification.innerHTML = `
            <div class="notification-icon">${icons[type]}</div>
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <div class="notification-message">${message}</div>
            </div>
        `;

        container.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 5000);
    }
}

// ============================================
// INITIALIZE APPLICATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    const app = new TaskManager();

    // Request notification permission
    app.requestNotificationPermission();

    // Make app globally accessible for debugging
    window.taskManager = app;
});
