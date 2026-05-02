import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiPost, apiGet } from '../utils/api.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Restore auth on mount
  useEffect(() => {
    const initAuth = () => {
      try {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          setIsAuthenticated(true);
          }
      } catch (err) {
        console.error('Auth init error:', err);
        localStorage.removeItem('currentUser');
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);


  const signup = async (email, password, name, role) => {
    try {
      setError(null);
      const response = await apiPost('/auth/register', { name, email, password, role });

      localStorage.setItem('authToken', JSON.stringify(response));
      localStorage.setItem('currentUser', JSON.stringify(response));
      setUser(response);
      setIsAuthenticated(true);
      return { success: true, user: response };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };


  const login = async (email, password) => {
    try {
      setError(null);
      const response = await apiPost('/auth/login', { email, password });

      localStorage.setItem('authToken', JSON.stringify(response));
      localStorage.setItem('currentUser', JSON.stringify(response));
      setUser(response);
      setIsAuthenticated(true);
      return { success: true, user: response };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };


  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, error, signup, login, logout, setError }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
