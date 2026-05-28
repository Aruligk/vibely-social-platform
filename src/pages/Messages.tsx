import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, orderBy, onSnapshot, addDoc, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Send, Phone, Video, Info, MoreVertical } from 'lucide-react';
import { cn, formatTimeAgo } from '../lib/utils';
import { motion } from 'motion/react';

export default function Messages() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // For demo, creating a global 'global_chat' room
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'asc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'messages');
    });

    return () => unsubscribe();
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !profile) return;
    
    try {
      await addDoc(collection(db, 'messages'), {
        chatId: 'global_chat',
        senderId: profile.uid,
        senderName: profile.displayName,
        senderPhoto: profile.photoURL,
        text: newMessage,
        createdAt: Date.now(),
      });
      setNewMessage('');
    } catch (error) {
       handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] md:h-[calc(100vh-4rem)] flex gap-4">
      {/* Sidebar - Chats List */}
      <div className="w-80 hidden lg:flex flex-col glass-panel rounded-2xl overflow-hidden shadow-lg border border-white/10">
         <div className="p-4 border-b border-white/10">
            <h2 className="text-xl font-bold text-white">Messages</h2>
            <div className="mt-4 bg-white/5 rounded-xl px-4 py-2 text-sm text-gray-400 border border-white/10">
               Search messages...
            </div>
         </div>
         <div className="flex-1 overflow-y-auto">
            {/* Hardcoded Global Chat for demo */}
            <div className="p-4 bg-white/5 border-l-4 border-vibely-neon-purple cursor-pointer hover:bg-white/10 transition-colors">
               <div className="flex items-center space-x-3">
                 <div className="w-12 h-12 rounded-full bg-gradient-to-br from-vibely-neon-blue to-vibely-neon-purple flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    #
                 </div>
                 <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                       <h3 className="text-white font-semibold truncate">Global Vibely</h3>
                       <span className="text-xs text-gray-400">Now</span>
                    </div>
                    <p className="text-sm text-gray-400 truncate">Join the global community</p>
                 </div>
               </div>
            </div>
         </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col glass-panel rounded-2xl overflow-hidden shadow-lg border border-white/10 relative">
        {/* Chat Header */}
        <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-white/5 backdrop-blur-md">
           <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-vibely-neon-blue to-vibely-neon-purple flex items-center justify-center text-white font-bold shadow-lg">
                #
              </div>
              <div>
                <h3 className="font-bold text-white">Global Vibely</h3>
                <p className="text-xs text-vibely-neon-blue">● Online</p>
              </div>
           </div>
           
           <div className="flex items-center space-x-4 text-gray-400">
              <button className="hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"><Phone className="w-5 h-5" /></button>
              <button className="hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"><Video className="w-5 h-5" /></button>
              <button className="hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"><Info className="w-5 h-5" /></button>
           </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
           {messages.map((msg, idx) => {
              const isMe = msg.senderId === profile?.uid;
              const showAvatar = idx === 0 || messages[idx - 1].senderId !== msg.senderId;
              
              return (
                 <motion.div 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   key={msg.id} 
                   className={cn("flex space-x-3 max-w-[80%]", isMe ? "ml-auto flex-row-reverse space-x-reverse" : "")}
                 >
                    {showAvatar ? (
                       <img src={msg.senderPhoto} alt="" className="w-8 h-8 rounded-full" />
                    ) : (
                       <div className="w-8 h-8" />
                    )}
                    
                    <div className={cn("flex flex-col", isMe ? "items-end" : "items-start")}>
                       {showAvatar && <span className="text-xs text-gray-400 mb-1 ml-1">{msg.senderName}</span>}
                       <div 
                         className={cn(
                           "px-4 py-2 rounded-2xl text-[15px] shadow-sm",
                           isMe ? "bg-gradient-to-r from-vibely-neon-purple to-vibely-neon-blue text-white rounded-tr-sm" : "bg-white/10 text-gray-100 rounded-tl-sm border border-white/5"
                         )}
                       >
                         {msg.text}
                       </div>
                    </div>
                 </motion.div>
              );
           })}
           <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-md">
           <form onSubmit={handleSendMessage} className="flex space-x-2">
              <input 
                type="text" 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-black/40 border border-white/10 rounded-full px-6 py-3 text-white placeholder-gray-500 outline-none focus:border-vibely-neon-purple/50 transition-colors" 
              />
              <button 
                type="submit"
                disabled={!newMessage.trim()}
                className="bg-gradient-to-r from-vibely-neon-purple to-vibely-neon-blue text-white p-3 rounded-full flex items-center justify-center hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                 <Send className="w-5 h-5" />
              </button>
           </form>
        </div>
      </div>
    </div>
  );
}
