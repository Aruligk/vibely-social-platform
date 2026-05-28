import React, { useState } from 'react';
import { Heart, MessageCircle, UserPlus, Zap, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatTimeAgo } from '../lib/utils';

type NotificationType = 'like' | 'comment' | 'follow' | 'system';

interface Notification {
  id: string;
  type: NotificationType;
  user: {
    name: string;
    handle: string;
    avatar: string;
  };
  content: string;
  time: number;
  read: boolean;
}

const DUMMY_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'like',
    user: { name: 'Sarah Connor', handle: '@sarahc', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah' },
    content: 'liked your recent reel about AI generation.',
    time: Date.now() - 1000 * 60 * 5, // 5 mins ago
    read: false,
  },
  {
    id: '2',
    type: 'follow',
    user: { name: 'Tech Bro', handle: '@tech_bro', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=techbro' },
    content: 'started following you.',
    time: Date.now() - 1000 * 60 * 45, // 45 mins ago
    read: false,
  },
  {
    id: '3',
    type: 'system',
    user: { name: 'Vibely AI', handle: '@vibely', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=vibely' },
    content: 'Your weekly creator analytics report is ready! You reached 12K accounts.',
    time: Date.now() - 1000 * 60 * 60 * 2, // 2 hours ago
    read: true,
  },
  {
    id: '4',
    type: 'comment',
    user: { name: 'Alex', handle: '@alex_dev', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex' },
    content: 'commented: "This is exactly what I was looking for. Amazing work!"',
    time: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
    read: true,
  }
];

const TypeIcon = ({ type }: { type: NotificationType }) => {
  switch (type) {
    case 'like': return <Heart className="w-5 h-5 text-vibely-neon-pink fill-current" />;
    case 'comment': return <MessageCircle className="w-5 h-5 text-vibely-neon-blue fill-current" />;
    case 'follow': return <UserPlus className="w-5 h-5 text-purple-400" />;
    case 'system': return <Zap className="w-5 h-5 text-yellow-400 fill-current" />;
    default: return <CheckCircle2 className="w-5 h-5 text-gray-400" />;
  }
};

export default function Notifications() {
  const [activeTab, setActiveTab] = useState<'all' | 'mentions'>('all');
  const [notifications, setNotifications] = useState(DUMMY_NOTIFICATIONS);

  const markAllRead = () => {
     setNotifications(prev => prev.map(n => ({...n, read: true})));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
       <div className="glass-panel p-6 rounded-2xl flex justify-between items-center sticky top-0 z-10">
          <h1 className="text-2xl font-display font-bold text-white">Notifications</h1>
          <button 
            onClick={markAllRead}
            className="text-sm text-vibely-neon-blue hover:text-blue-400 font-medium transition-colors"
          >
            Mark all as read
          </button>
       </div>

       <div className="flex space-x-2 border-b border-white/10 mb-4 pb-2">
           <button 
             onClick={() => setActiveTab('all')}
             className={cn("px-4 py-2 font-medium rounded-lg transition-colors", activeTab === 'all' ? "bg-white/10 text-white" : "text-gray-400 hover:text-gray-300")}
           >
              All
           </button>
           <button 
             onClick={() => setActiveTab('mentions')}
             className={cn("px-4 py-2 font-medium rounded-lg transition-colors", activeTab === 'mentions' ? "bg-white/10 text-white" : "text-gray-400 hover:text-gray-300")}
           >
              @ Mentions
           </button>
       </div>

       <div className="space-y-4">
          <AnimatePresence>
             {notifications.map((notif, index) => (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={notif.id}
                  className={cn(
                    "glass-panel p-4 rounded-xl flex items-start space-x-4 transition-colors cursor-pointer",
                    !notif.read ? "bg-vibely-neon-purple/5 border border-vibely-neon-purple/20" : "hover:bg-white/5"
                  )}
                >
                   <div className="relative">
                      <img src={notif.user.avatar} alt="" className="w-12 h-12 rounded-full bg-white/10" />
                      <div className="absolute -bottom-1 -right-1 bg-vibely-bg rounded-full p-1 border-2 border-vibely-bg">
                         <TypeIcon type={notif.type} />
                      </div>
                   </div>
                   <div className="flex-1 min-w-0">
                      <p className="text-gray-300 text-[15px]">
                         <span className="font-bold text-white mr-1">{notif.user.name}</span>
                         {notif.content}
                      </p>
                      <p className="text-sm text-vibely-neon-blue mt-1 font-medium">
                         {formatTimeAgo(notif.time)}
                      </p>
                   </div>
                   {!notif.read && (
                      <div className="w-2 h-2 rounded-full bg-vibely-neon-purple self-center" />
                   )}
                </motion.div>
             ))}
          </AnimatePresence>
       </div>
    </div>
  );
}
