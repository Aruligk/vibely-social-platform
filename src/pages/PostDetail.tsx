import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import PostItem from '../components/PostItem';
import { ArrowLeft } from 'lucide-react';
import Loading from '../components/ui/Loading';
import { motion } from 'motion/react';

export default function PostDetail() {
  const { postId } = useParams<{ postId: string }>();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!postId) return;
    
    setLoading(true);
    const postRef = doc(db, 'posts', postId);
    
    const unsubscribe = onSnapshot(postRef, (docSnap) => {
      if (docSnap.exists()) {
        setPost({ id: docSnap.id, ...docSnap.data() });
      } else {
        setPost(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [postId]);

  if (loading) return <Loading />;

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4">
        <h2 className="text-xl text-gray-300 font-semibold">Post not found</h2>
        <button onClick={() => navigate('/')} className="text-vibely-neon-purple hover:underline">
           Return Home
        </button>
      </div>
    );
  }

  const handleDragEnd = (_: any, info: any) => {
    // If swiped down by more than 100px, navigate back
    if (info.offset.y > 100) {
      navigate(-1);
    }
  };

  return (
    <motion.div 
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
      className="w-full max-w-2xl mx-auto space-y-6"
    >
      <div className="flex items-center space-x-4 mb-4">
        <button 
          onClick={() => navigate(-1)} 
          className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
        >
           <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-bold font-display text-white">Post</h1>
      </div>
      
      <PostItem post={post} currentUser={profile} isDetailView={true} />
    </motion.div>
  );
}
