import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Settings, Edit3, Grid, Bookmark, PlaySquare } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export default function Profile() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'posts' | 'reels' | 'saved'>('posts');
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [savedPosts, setSavedPosts] = useState<any[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const fetchUserPosts = async () => {
      try {
        const q = query(
          collection(db, 'posts'), 
          where('authorId', '==', profile.uid),
            // Firestore requires an index for this if ordering by createdAt after filtering.
            // Simplified query, client side sort for demo
        );
        const snapshot = await getDocs(q);
        const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
        posts.sort((a, b) => b.createdAt - a.createdAt);
        setUserPosts(posts);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'posts');
      }
    };
    fetchUserPosts();
  }, [profile]);
  
  useEffect(() => {
    if (!profile || activeTab !== 'saved') return;
    const fetchSavedPosts = async () => {
      setSavedLoading(true);
      try {
        const q = query(collection(db, 'users', profile.uid, 'savedPosts'), orderBy('savedAt', 'desc'));
        const snapshot = await getDocs(q);
        const savedPostsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
        setSavedPosts(savedPostsData);
      } catch (error) {
        console.error("Error fetching saved posts", error);
      } finally {
        setSavedLoading(false);
      }
    };
    fetchSavedPosts();
  }, [profile, activeTab]);

  if (!profile) return null;

  return (
    <div className="space-y-8 pb-10">
      {/* Profile Header */}
      <div className="glass-panel overflow-hidden rounded-3xl relative">
        {/* Banner */}
        <div className="h-48 bg-gradient-to-r from-vibely-neon-purple to-vibely-neon-blue opacity-50 relative pointer-events-none" />
        
        <div className="px-6 pb-6 relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end -mt-16 sm:-mt-20 mb-4">
             <div className="relative">
                <img 
                  src={profile.photoURL} 
                  alt={profile.displayName} 
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-vibely-bg bg-vibely-bg object-cover" 
                />
             </div>
             
             <div className="flex space-x-3 mt-4 md:mt-0">
               <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center space-x-2">
                 <Edit3 className="w-4 h-4" />
                 <span>Edit Profile</span>
               </button>
               <button className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl transition-colors">
                 <Settings className="w-5 h-5" />
               </button>
             </div>
          </div>

          <div>
             <h1 className="text-3xl font-display font-bold text-white">{profile.displayName}</h1>
             <p className="text-gray-400 font-medium">{profile.handle}</p>
             <p className="mt-4 text-gray-200 max-w-2xl">{profile.bio}</p>
             
             <div className="flex items-center space-x-6 mt-6">
                <div className="flex space-x-1 items-end">
                   <span className="text-2xl font-bold text-white">0</span>
                   <span className="text-gray-400 mb-1">Followers</span>
                </div>
                <div className="flex space-x-1 items-end">
                   <span className="text-2xl font-bold text-white">0</span>
                   <span className="text-gray-400 mb-1">Following</span>
                </div>
                <div className="flex space-x-1 items-end">
                   <span className="text-2xl font-bold text-white">{userPosts.length}</span>
                   <span className="text-gray-400 mb-1">Posts</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Profile Tabs */}
      <div>
        <div className="flex space-x-1 border-b border-white/10 mb-6">
           <button 
             onClick={() => setActiveTab('posts')}
             className={cn("px-6 py-4 font-medium relative transition-colors", activeTab === 'posts' ? "text-white" : "text-gray-500 hover:text-gray-300")}
           >
              <div className="flex items-center space-x-2">
                 <Grid className="w-4 h-4" /> <span>Posts</span>
              </div>
              {activeTab === 'posts' && <motion.div layoutId="profileTab" className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-vibely-neon-purple" />}
           </button>
           <button 
             onClick={() => setActiveTab('reels')}
             className={cn("px-6 py-4 font-medium relative transition-colors", activeTab === 'reels' ? "text-white" : "text-gray-500 hover:text-gray-300")}
           >
              <div className="flex items-center space-x-2">
                 <PlaySquare className="w-4 h-4" /> <span>Reels</span>
              </div>
              {activeTab === 'reels' && <motion.div layoutId="profileTab" className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-vibely-neon-purple" />}
           </button>
           <button 
             onClick={() => setActiveTab('saved')}
             className={cn("px-6 py-4 font-medium relative transition-colors", activeTab === 'saved' ? "text-white" : "text-gray-500 hover:text-gray-300")}
           >
              <div className="flex items-center space-x-2">
                 <Bookmark className="w-4 h-4" /> <span>Saved</span>
              </div>
              {activeTab === 'saved' && <motion.div layoutId="profileTab" className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-vibely-neon-purple" />}
           </button>
        </div>

        {/* Content Grid */}
        {activeTab === 'posts' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
             {userPosts.map((post) => (
                <div key={post.id} className="aspect-square glass-panel rounded-2xl p-4 overflow-hidden relative group cursor-pointer hover:border-vibely-neon-purple/50 transition-colors">
                  {post.mediaUrls?.[0] ? (
                    <img src={post.mediaUrls[0]} className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <p className="text-gray-300 text-sm line-clamp-6 relative z-10">{post.content}</p>
                  )}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center space-y-2 opacity-0 group-hover:opacity-100 transition-opacity z-20"
                  >
                     <div className="flex space-x-4 text-white">
                        <div className="flex items-center space-x-1"><span className="font-bold">{post.likesCount || 0}</span> <span>Likes</span></div>
                        <div className="flex items-center space-x-1"><span className="font-bold">{post.commentsCount || 0}</span> <span>Comments</span></div>
                     </div>
                  </motion.div>
                </div>
             ))}
             {userPosts.length === 0 && (
                <div className="col-span-full py-12 text-center text-gray-500">
                   No posts yet.
                </div>
             )}
          </div>
        )}
        
        {activeTab === 'saved' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
             {savedLoading ? (
                <div className="col-span-full py-12 text-center text-gray-500">Loading saved posts...</div>
             ) : savedPosts.map((post) => (
                <div key={post.id} className="aspect-square glass-panel rounded-2xl p-4 overflow-hidden relative group cursor-pointer hover:border-vibely-neon-purple/50 transition-colors">
                  {post.postData?.mediaUrls?.[0] ? (
                    <img src={post.postData.mediaUrls[0]} className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <p className="text-gray-300 text-sm line-clamp-6 relative z-10">{post.postData?.content || 'Saved Post'}</p>
                  )}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center space-y-2 opacity-0 group-hover:opacity-100 transition-opacity z-20"
                  >
                     <img src={post.postData?.authorPhoto} className="w-10 h-10 rounded-full mb-1" />
                     <p className="text-white font-bold">{post.postData?.authorName}</p>
                     <div className="flex space-x-4 text-white text-sm">
                        <div className="flex items-center space-x-1"><span className="font-bold">{post.postData?.likesCount || 0}</span> <span>Likes</span></div>
                     </div>
                  </motion.div>
                </div>
             ))}
             {!savedLoading && savedPosts.length === 0 && (
                <div className="col-span-full py-12 text-center text-gray-500">
                   No saved posts.
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
}
