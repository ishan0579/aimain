import React, { createContext, useContext, useState, useEffect } from 'react';
import { STATIC_USERS } from '../lib/staticData';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [abortController, setAbortController] = useState(new AbortController());

 useEffect(() => {
  const storedToken = localStorage.getItem('token') || localStorage.getItem('accessToken');
  const storedUser = localStorage.getItem('user');
  if (storedToken && storedUser) {
    setToken(storedToken);
    setUser(JSON.parse(storedUser)); // ✅ This will now include profile.classId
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

    // ✅ CREATE FRESH ABORT CONTROLLER FOR NEW USER
    const newAbortController = new AbortController();
    setAbortController(newAbortController);

    // Normalize role to uppercase for API compatibility
    const normalizedRole = (userData.role || role).toUpperCase();
    const newToken = `token_${userData.id}_${normalizedRole}`;
    const { password: _pw, ...userResponse } = userData;

    // Check if this student has completed onboarding before
    const onboardingKey = `onboarding_done_${userData.id}`;
    const hasCompletedOnboarding = localStorage.getItem(onboardingKey) === 'true';

    const finalUser = {
      ...userResponse,
      role: normalizedRole,
      isNewUser: normalizedRole === 'STUDENT' && !hasCompletedOnboarding,
    };

    setToken(newToken);
    setUser(finalUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(finalUser));
    localStorage.setItem('userRole', normalizedRole);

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

  console.log("✅ Completing onboarding with profile:", profile);

  const updatedUser = {
    ...user,
    isNewUser: false,
    profile: {
      ...(user.profile || {}),
      id:           user.profile?.id || user.id,
      classId:      profile.classId,
      schoolId:     profile.schoolId,
      branchId:     profile.branchId,
      gradeGroupId: profile.gradeGroupId,
    },
  };

  console.log("📦 Updated user object with classId:", updatedUser);

  setUser(updatedUser);
  localStorage.setItem('user', JSON.stringify(updatedUser));
};

 const logout = async () => {
  console.log("🔴 Starting logout process...");
  
  // ✅ ABORT ALL PENDING REQUESTS IMMEDIATELY
  abortController.abort();
  setAbortController(new AbortController());

  // ✅ RESET STATE IMMEDIATELY (this causes React to re-render)
  setUser(null);
  setToken(null);

  try {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      await fetch(`http://localhost:5000/api/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
    }
  } catch (err) {
    console.error('Logout API error:', err);
  }
  
  // ✅ CLEAR ALL AUTH & USER-SPECIFIC DATA
  localStorage.removeItem('token');
  localStorage.removeItem('accessToken');
  localStorage.removeItem('user');
  localStorage.removeItem('userRole');
  localStorage.removeItem('refreshToken');
  
  // ✅ CLEAR ALL USER-SPECIFIC CACHE/STATE
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.includes('project') || key?.includes('assignment') || 
        key?.includes('active') || key?.includes('onboarding_done') ||
        key?.includes('student') || key?.includes('profile')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key));
  sessionStorage.clear();

  console.log("✅ Logout cleanup complete");
  
  // ✅ HARD REDIRECT TO CORRECT ROUTE (account for /aicockpit basename)
  setTimeout(() => {
    window.location.href = `/aicockpit/?t=${Date.now()}`;
  }, 100);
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
      abortSignal: abortController.signal,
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