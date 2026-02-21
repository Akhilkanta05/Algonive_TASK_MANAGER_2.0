import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulated auth check
    try {
      const storedUser = localStorage.getItem('tm_user');
      if (storedUser && storedUser !== 'undefined') {
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error("Failed to parse user", e);
      localStorage.removeItem('tm_user');
    }
    setLoading(false);
  }, []);

  const signup = (name, email, password) => {
    const newUser = { id: Date.now().toString(), name, email, role: 'Member' };
    setUser(newUser);
    localStorage.setItem('tm_user', JSON.stringify(newUser));
    return true;
  };

  const login = (email, password) => {
    // Extract a name from email if possible
    const nameFromEmail = email.split('@')[0];
    const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
    const mockUser = { id: '1', name: formattedName || 'User', email, role: 'Admin' };
    setUser(mockUser);
    localStorage.setItem('tm_user', JSON.stringify(mockUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tm_user');
  };

  const updateProfile = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('tm_user', JSON.stringify(updatedUser));

    // Sync with team list
    const savedTeam = localStorage.getItem('velocity_team');
    if (user && updatedUser && savedTeam) {
      try {
        const team = JSON.parse(savedTeam);
        const updatedTeam = team.map(m =>
          m && m.email === user.email ? { ...m, ...updates, name: updates.name || m.name } : m
        );
        localStorage.setItem('velocity_team', JSON.stringify(updatedTeam));
      } catch (e) {
        console.error("Failed to parse team", e);
      }
    }
  };

  const updateStatus = (newStatus) => {
    if (!user) return;
    const updatedUser = { ...user, status: newStatus };
    setUser(updatedUser);
    localStorage.setItem('tm_user', JSON.stringify(updatedUser));

    const savedTeam = localStorage.getItem('velocity_team');
    try {
      const team = savedTeam ? JSON.parse(savedTeam) : [];

      const memberExists = team.some(m => m && m.email === user.email);
      let updatedTeam;

      if (memberExists) {
        updatedTeam = team.map(m => m && m.email === user.email ? { ...m, status: newStatus } : m);
      } else {
        const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U';
        updatedTeam = [...team, {
          id: Date.now(),
          name: user.name || 'User',
          email: user.email,
          status: newStatus,
          role: user.role || 'Member',
          avatar: initials
        }];
      }
      localStorage.setItem('velocity_team', JSON.stringify(updatedTeam));
    } catch (e) {
      console.error("Failed to sync status with team", e);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, signup, updateProfile, updateStatus, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
