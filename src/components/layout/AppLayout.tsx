import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, Compass, PlaySquare, Video, MessageSquare, Bell, User, LogOut, Settings as SettingsIcon, PlusSquare } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { logout } from '../../lib/firebase';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';
import UploadVideoModal from '../UploadVideoModal';

export default function AppLayout() {
  const { profile } = useAuth();
  const location = useLocation();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Compass, label: 'Explore', path: '/explore' },
    { icon: PlaySquare, label: 'Reels', path: '/reels' },
    { icon: Video, label: 'Watch', path: '/watch' },
    { icon: MessageSquare, label: 'Messages', path: '/messages' },
    { icon: Bell, label: 'Notifications', path: '/notifications' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  return (
    <div className="min-h-screen flex bg-transparent">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-white/10 fixed h-screen z-50 bg-black/40 backdrop-blur-xl">
        <div className="p-6">
          <Link to="/" className="text-3xl font-display font-bold text-gradient tracking-tight">
            Vibely
          </Link>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all relative overflow-hidden group",
                  isActive ? "text-white bg-white/10 font-medium" : "text-gray-400 hover:text-white hover:bg-white/5"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="activeTab" 
                    className="absolute inset-0 bg-gradient-to-r from-vibely-neon-purple/20 to-transparent opacity-50"
                  />
                )}
                <Icon className={cn("w-6 h-6", isActive ? "text-vibely-neon-purple" : "")} />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all relative overflow-hidden group mt-4 border border-vibely-neon-purple/30 bg-vibely-neon-purple/10 text-white hover:bg-vibely-neon-purple/20 shadow-[0_0_15px_rgba(139,92,246,0.1)]"
          >
             <PlusSquare className="w-6 h-6 text-vibely-neon-purple" />
             <span className="relative z-10 font-bold">Upload Video</span>
          </button>
        </nav>

        <div className="p-4 mt-auto">
          {profile && (
            <div className="flex items-center space-x-3 mb-4 px-2">
              <img src={profile.photoURL} alt={profile.displayName} className="w-10 h-10 rounded-full border border-white/20" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{profile.displayName}</p>
                <p className="text-xs text-gray-500 truncate">{profile.handle}</p>
              </div>
            </div>
          )}
          <button 
            onClick={logout}
            className="flex w-full items-center space-x-3 px-4 py-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-6 h-6" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 relative min-h-screen pb-20 md:pb-0 h-screen overflow-y-auto w-full max-w-7xl mx-auto">
        <div className="md:hidden flex items-center justify-between p-4 glass-panel border-b border-white/10 sticky top-0 z-40 backdrop-blur-xl bg-black/40">
           <Link to="/" className="text-xl font-display font-bold text-gradient tracking-tight">
              Vibely
           </Link>
           <button 
             onClick={() => setIsUploadModalOpen(true)}
             className="p-2 rounded-full bg-vibely-neon-purple/20 text-vibely-neon-purple hover:bg-vibely-neon-purple/30 transition-colors"
           >
              <PlusSquare className="w-5 h-5" />
           </button>
        </div>
        <div className="max-w-4xl mx-auto w-full p-4 md:p-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-black/40 backdrop-blur-xl border-t border-white/10 z-50 pb-safe">
        <div className="flex items-center justify-around p-3">
          {navItems.slice(0, 5).map((item) => {
             const isActive = location.pathname === item.path;
             const Icon = item.icon;
             return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "p-2 rounded-xl transition-all flex flex-col items-center",
                  isActive ? "text-vibely-neon-purple" : "text-gray-400 hover:text-white"
                )}
              >
                <Icon className={cn("w-6 h-6 mb-1", isActive ? "fill-current" : "")} />
                <span className="text-[10px]">{item.label}</span>
              </Link>
             )
          })}
        </div>
      </nav>
      
      <UploadVideoModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
      />
    </div>
  );
}
