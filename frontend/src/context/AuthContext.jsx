// /DaSpCoRate/frontend/src/context/AuthContext.jsx

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { loginUser, getMe } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // useNavigate Hook hier initialisieren

  const isAuthenticated = !!user;

  useEffect(() => {
    const validateTokenAndFetchUser = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const userData = await getMe();
        setUser(userData);
      } catch {
        localStorage.removeItem('authToken');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    validateTokenAndFetchUser();
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      toast.error('Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.', {
        id: 'session-expired',
      });
      navigate('/login', { replace: true });
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [navigate]);

  const refreshUser = useCallback(async () => {
    const userData = await getMe();
    setUser(userData);
    return userData;
  }, []);

  const login = async (email, password) => {
    try {
      const data = await loginUser(email, password);
      localStorage.setItem('authToken', data.access_token);
      
      const userData = await getMe();
      setUser(userData); // State aktualisieren

      switch (userData.role) {
        case 'admin':
          navigate('/admin', { replace: true });
          break;
        case 'trainer':
          navigate('/dashboard', { replace: true });
          break;
        case 'couple':
          navigate('/couple-dashboard', { replace: true });
          break;
        default:
          // Fallback, falls die Rolle unbekannt ist
          navigate('/login', { replace: true }); 
          break;
      }

    } catch (error) {
      console.error("Login fehlgeschlagen:", error);
      // Den Fehler weiterwerfen, damit die LoginPage ihn behandeln kann
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
    navigate('/login');
  };

  const value = { isAuthenticated, user, login, logout, refreshUser, loading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);