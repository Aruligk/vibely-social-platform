/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Home from './pages/Home';
import Loading from './components/ui/Loading';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Explore from './pages/Explore';
import Reels from './pages/Reels';
import Notifications from './pages/Notifications';
import Watch from './pages/Watch';
import PostDetail from './pages/PostDetail';
import React from 'react';

// Require Auth Guard
function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  
  return children;
}

// Redirect if already logged in
function RequireNoAuth({ children }: { children: JSX.Element }) {
    const { user, loading } = useAuth();
    
    if (loading) return <Loading />;
    if (user) return <Navigate to="/" replace />;
    
    return children;
}

// Placeholders for other routes
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex items-center justify-center h-64 glass-panel rounded-2xl">
    <h1 className="text-2xl font-display text-gradient">{title}</h1>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={
            <RequireNoAuth><Login /></RequireNoAuth>
          } />
          
          <Route path="/" element={
            <RequireAuth><AppLayout /></RequireAuth>
          }>
            <Route index element={<Home />} />
            <Route path="post/:postId" element={<PostDetail />} />
            <Route path="explore" element={<Explore />} />
            <Route path="reels" element={<Reels />} />
            <Route path="watch" element={<Watch />} />
            <Route path="messages" element={<Messages />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}
