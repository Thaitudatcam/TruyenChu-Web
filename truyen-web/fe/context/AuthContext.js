'use client';
import { createContext, useState, useContext, useEffect, useRef } from 'react';
import Cookies from 'js-cookie';  // Cần cài: npm install js-cookie

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);

  useEffect(() => {
    const token = Cookies.get('token');
    const userData = Cookies.get('user');
    
    if (token && userData && isMounted.current) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error('Failed to parse user data');
      }
    }
    
    if (isMounted.current) {
      setLoading(false);
    }
    
    return () => {
      isMounted.current = false;
    };
  }, []);

  const login = (token, userData) => {
    Cookies.set('token', token, { expires: 7 });  // 7 ngày
    Cookies.set('user', JSON.stringify(userData), { expires: 7 });
    setUser(userData);
  };

  const logout = () => {
    Cookies.remove('token');
    Cookies.remove('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);