# Velocity - Task Management for Small Teams

Velocity is a premium, high-performance task management web application designed for small teams and startups. Built with React, Vite, and Framer Motion, it features a stunning glassmorphism UI and smooth interactive elements.

## Features

- 🔐 **Secure Authentication**: Mocked login system integrated with React Context.
- 📊 **Dynamic Dashboard**: Real-time stats and task overview.
- ➕ **Task Management**: Create tasks with assignees, priorities, and deadlines.
- ✅ **Status Tracking**: Cycle through task statuses (Pending → In Progress → Completed).
- 🔔 **Intelligent Reminders**: Visual indicators for overdue tasks and notifications for critical priorities.
- 👥 **Team Insights**: Dedicated view for monitoring team members and their roles.

## Tech Stack

- **Frontend**: React (Vite)
- **Styling**: Vanilla CSS with Glassmorphism
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Date Handling**: date-fns

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

3. **Login**:
   - Use any email (e.g., `admin@test.com`) and any password to enter the dashboard.

## Project Structure

- `src/context/AuthContext.jsx`: Authentication state management.
- `src/components/Sidebar.jsx`: Premium navigation component.
- `src/components/TaskModal.jsx`: Task creation interface.
- `src/pages/Dashboard.jsx`: Main workspace with stats and filters.
- `src/pages/Team.jsx`: Team members directory.
