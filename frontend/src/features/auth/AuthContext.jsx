import { createContext, useState, useEffect, useContext } from 'react';
import authService from './authService';

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await authService.getMe();
          setUser(userData);
        } catch (error) {
          console.error('Failed to verify token:', error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    checkUser();
  }, []);

  const login = async (userData) => {
    const res = await authService.login(userData);
    setUser(res);
  };

  const register = async (userData) => {
    const res = await authService.register(userData);
    setUser(res);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updatePlan = (plan) => {
    if (user) {
      setUser({ ...user, plan });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updatePlan }}>
      {children}
    </AuthContext.Provider>
  );
};
