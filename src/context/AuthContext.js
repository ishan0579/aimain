import React, { createContext, useContext, useState, useEffect } from 'react';
import { STATIC_USERS } from '../lib/staticData';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

 useEffect(() => {
    const storedToken = localStorage.getItem('token') || localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role) => {
    // Check static users first
    let userData = STATIC_USERS[email];

    // If not found in static users, check dynamically registered users
    if (!userData) {
      const dynamicUsersRaw = localStorage.getItem('dynamic_users');
      const dynamicUsers = dynamicUsersRaw ? JSON.parse(dynamicUsersRaw) : {};
      userData = dynamicUsers[email];
    }

    if (!userData || userData.password !== password) {
      return { success: false, error: 'Invalid username or password' };
    }
    if (userData.role !== role) {
      return { success: false, error: 'Invalid role for this user' };
    }

    const newToken = `token_${userData.id}_${userData.role}`;
    const { password: _pw, ...userResponse } = userData;

    // Check if this student has completed onboarding before
    const onboardingKey = `onboarding_done_${userData.id}`;
    const hasCompletedOnboarding = localStorage.getItem(onboardingKey) === 'true';

    const finalUser = {
      ...userResponse,
      isNewUser: role === 'student' && !hasCompletedOnboarding,
    };

    setToken(newToken);
    setUser(finalUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(finalUser));

    return { success: true, user: finalUser };
  };

  const register = (name, email, admissionNo, role) => {
    const username = name.toLowerCase().replace(' ', '.') + '.' + admissionNo;
    const password = 'Pass@' + admissionNo;

    const newUser = {
      id: `user_${admissionNo}`,
      name,
      email: username,       // username is used as the key
      originalEmail: email,
      admissionNo,
      password,
      role,
    };

    // Save to dynamic users in localStorage
    const dynamicUsersRaw = localStorage.getItem('dynamic_users');
    const dynamicUsers = dynamicUsersRaw ? JSON.parse(dynamicUsersRaw) : {};
    dynamicUsers[username] = newUser;
    localStorage.setItem('dynamic_users', JSON.stringify(dynamicUsers));

    return { username, password };
  };

  const completeOnboarding = (profile) => {
    if (!user) return;
    const onboardingKey = `onboarding_done_${user.id}`;
    localStorage.setItem(onboardingKey, 'true');

    const updatedUser = { ...user, isNewUser: false, ...profile };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      token,
      setToken,
      login,
      logout,
      loading,
      register,
      completeOnboarding,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};