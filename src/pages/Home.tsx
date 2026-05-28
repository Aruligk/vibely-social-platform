import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Image as ImageIcon, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PostItem from '../components/PostItem';

export default function Home() {
  const { profile } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(postsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'posts');
    });

    return () => unsubscribe();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim() || !profile) return;
    
    try {
      await addDoc(collection(db, 'posts'), {
        authorId: profile.uid,
        authorName: profile.displayName,
        authorHandle: profile.handle,
        authorPhoto: profile.photoURL,
        content: newPost,
        mediaUrls: [],
        likesCount: 0,
        commentsCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      setNewPost('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'posts');
    }
  };

  return (
    <div className="space-y-6">
      {/* Stories Section  */}
      <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-hide">
        <div className="flex-shrink-0 w-20 flex flex-col items-center space-y-2 cursor-pointer group">
           <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-vibely-neon-pink to-vibely-neon-purple p-[2px]">
             <div className="w-full h-full bg-vibely-bg rounded-full flex items-center justify-center p-1 relative border-2 border-transparent">
               <img src={profile?.photoURL} alt="Your story" className="w-full h-full rounded-full object-cover" />
               <div className="absolute bottom-0 right-0 bg-vibely-neon-blue rounded-full w-5 h-5 flex items-center justify-center border-2 border-vibely-bg">
                 <span className="text-xs font-bold leading-none">+</span>
               </div>
             </div>
           </div>
           <span className="text-xs text-gray-400 group-hover:text-white transition-colors">Your Story</span>
        </div>
        {/* Placeholder stories */}
        {[1,2,3,4,5,6].map((i) => (
           <div key={i} className="flex-shrink-0 w-20 flex flex-col items-center space-y-2 cursor-pointer group">
           <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-vibely-neon-pink to-vibely-neon-purple p-[2px]">
             <div className="w-full h-full bg-vibely-bg rounded-full flex items-center justify-center relative p-[2px]">
               <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=user${i}`} alt={`User ${i}`} className="w-full h-full rounded-full object-cover bg-white/5" />
             </div>
           </div>
           <span className="text-xs text-gray-400 group-hover:text-white transition-colors truncate w-full text-center">User {i}</span>
        </div>
        ))}
      </div>

      {/* New Post Creator */}
      <div className="glass-panel rounded-2xl p-4">
        <form onSubmit={handleCreatePost}>
          <div className="flex space-x-4">
            <img src={profile?.photoURL} className="w-10 h-10 rounded-full bg-white/10" alt="" />
            <div className="flex-1">
              <textarea 
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="What's your vibe today?"
                className="w-full bg-transparent resize-none outline-none text-lg text-white placeholder-gray-500"
                rows={2}
              />
            </div>
          </div>
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
             <button type="button" className="text-vibely-neon-blue hover:text-blue-400 transition-colors p-2 rounded-full hover:bg-white/5">
                <ImageIcon className="w-5 h-5" />
             </button>
             <button 
               type="submit" 
               disabled={!newPost.trim()}
               className="bg-gradient-to-r from-vibely-neon-purple to-vibely-neon-blue text-white px-6 py-2 rounded-full font-medium flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              >
                <span>Post</span>
                <Send className="w-4 h-4 ml-1" />
             </button>
          </div>
        </form>
      </div>

      {/* Feed */}
      <div className="space-y-6">
        <AnimatePresence>
          {posts.map((post) => (
            <PostItem key={post.id} post={post} currentUser={profile} />
          ))}
        </AnimatePresence>
        {posts.length === 0 && (
          <div className="text-center py-20 text-gray-500">
             <p className="text-lg">No posts yet.</p>
             <p className="text-sm">Be the first to share your vibe!</p>
          </div>
        )}
      </div>
    </div>
  );
}
