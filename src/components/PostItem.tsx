import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Image as ImageIcon, Send, Trash2, AlertTriangle, AlertCircle } from 'lucide-react';
import { formatTimeAgo, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';

export default function PostItem({ post, currentUser, isDetailView = false }: { post: any, currentUser: any, isDetailView?: boolean }) {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const [hasLiked, setHasLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [hasBookmarked, setHasBookmarked] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);
  
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isAuthor = currentUser?.uid === post.authorId;
  const postRef = doc(db, 'posts', post.id);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!currentUser?.uid) return;
    
    // Listen for likes
    const likeDocRef = doc(db, 'posts', post.id, 'likes', currentUser.uid);
    const unSubLike = onSnapshot(likeDocRef, (docSnap) => {
      setHasLiked(docSnap.exists());
    });
    
    // Listen for bookmarks
    const bookmarkDocRef = doc(db, 'users', currentUser.uid, 'savedPosts', post.id);
    const unSubBookmark = onSnapshot(bookmarkDocRef, (docSnap) => {
      setHasBookmarked(docSnap.exists());
    });
    
    // Listen for comments
    const q = query(
      collection(db, 'posts', post.id, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(isDetailView ? 50 : 3)
    );
    
    const unSubComments = onSnapshot(q, (snapshot) => {
      const commData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setComments(commData);
    });

    return () => {
      unSubLike();
      unSubBookmark();
      unSubComments();
    };
  }, [post.id, currentUser?.uid, isDetailView]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, 'posts', post.id));
      if (isDetailView) {
        navigate('/');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'posts');
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleReport = async () => {
    setIsReporting(true);
    try {
      await addDoc(collection(db, 'reports'), {
        postId: post.id,
        reporterId: currentUser?.uid,
        reason: 'Flagged for moderation',
        status: 'pending',
        createdAt: Date.now(),
      });
      setReportSuccess(true);
      setTimeout(() => setReportSuccess(false), 3000);
      setShowMenu(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reports');
    } finally {
      setIsReporting(false);
    }
  };
  
  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser?.uid || isLiking) return;
    setIsLiking(true);
    try {
      const likeDocRef = doc(db, 'posts', post.id, 'likes', currentUser.uid);
      if (hasLiked) {
        await deleteDoc(likeDocRef);
        await updateDoc(postRef, {
          likesCount: increment(-1)
        });
      } else {
        await setDoc(likeDocRef, {
          userId: currentUser.uid,
          createdAt: serverTimestamp()
        });
        await updateDoc(postRef, {
          likesCount: increment(1)
        });
      }
    } catch (error) {
      console.error('Like error:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser?.uid || isBookmarking) return;
    setIsBookmarking(true);
    try {
      const bookmarkDocRef = doc(db, 'users', currentUser.uid, 'savedPosts', post.id);
      if (hasBookmarked) {
        await deleteDoc(bookmarkDocRef);
      } else {
        await setDoc(bookmarkDocRef, {
          postId: post.id,
          savedAt: Date.now(),
          postData: post
        });
      }
    } catch (error) {
      console.error('Bookmark error:', error);
    } finally {
      setIsBookmarking(false);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser?.uid || isSubmittingComment) return;
    setIsSubmittingComment(true);
    
    try {
      await addDoc(collection(db, 'posts', post.id, 'comments'), {
        text: newComment,
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        authorPhoto: currentUser.photoURL,
        createdAt: Date.now()
      });
      
      await updateDoc(postRef, {
        commentsCount: increment(1)
      });
      setNewComment('');
    } catch (error) {
      console.error('Comment error', error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const deepLink = `${window.location.origin}/post/${post.id}`;
    try {
      await navigator.clipboard.writeText(deepLink);
      setToastMessage('Link copied to clipboard!');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (error) {
      console.error('Failed to copy', error);
      setToastMessage('Failed to copy link');
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const postContent = (
    <>
      <div className="flex justify-between items-start mb-4">
         <div className="flex items-center space-x-3 cursor-pointer" onClick={(e) => { e.stopPropagation(); navigate(`/post/${post.id}`); }}>
            <img src={post.authorPhoto} alt={post.authorName} className="w-12 h-12 rounded-full bg-white/10 object-cover" />
            <div>
              <h3 className="font-semibold text-white hover:underline">{post.authorName}</h3>
              <p className="text-gray-400 text-sm">{post.authorHandle} • {formatTimeAgo(post.createdAt)}</p>
            </div>
         </div>
         
         <div className="relative" ref={menuRef}>
           <button 
             onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }} 
             className="text-gray-500 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors"
           >
             <MoreHorizontal className="w-5 h-5" />
           </button>
           
           <AnimatePresence>
             {showMenu && (
               <motion.div 
                 onClick={(e) => e.stopPropagation()}
                 initial={{ opacity: 0, scale: 0.95, y: -10 }}
                 animate={{ opacity: 1, scale: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.95, y: -10 }}
                 className="absolute right-0 mt-2 w-48 bg-[#18181b] border border-white/10 rounded-xl shadow-xl overflow-hidden z-20"
               >
                 {isAuthor && (
                   <button
                     onClick={() => { setShowMenu(false); setShowDeleteConfirm(true); }}
                     className="w-full flex items-center space-x-2 px-4 py-3 text-sm text-red-400 hover:bg-white/5 transition-colors text-left"
                   >
                     <Trash2 className="w-4 h-4" />
                     <span>Delete Post</span>
                   </button>
                 )}
                 <button
                   onClick={handleReport}
                   disabled={isReporting || reportSuccess}
                   className="w-full flex items-center space-x-2 px-4 py-3 text-sm text-gray-300 hover:bg-white/5 transition-colors text-left disabled:opacity-50"
                 >
                   <AlertTriangle className="w-4 h-4" />
                   <span>{reportSuccess ? 'Reported' : 'Report for moderation'}</span>
                 </button>
               </motion.div>
             )}
           </AnimatePresence>
         </div>
      </div>
      
      <p className="text-gray-100 text-[15px] leading-relaxed mb-4 whitespace-pre-wrap">{post.content}</p>
      
      {post.mediaUrls && post.mediaUrls.length > 0 && (
        <div 
          onClick={(e) => {
             if (!isDetailView) {
               navigate(`/post/${post.id}`);
             }
          }}
          className={cn("rounded-xl overflow-hidden mb-4 border border-white/10 bg-black/40", !isDetailView && "cursor-pointer")}
        >
          {post.mediaUrls[0].includes('.mp4') || post.mediaUrls[0].includes('video') ? (
             <video src={post.mediaUrls[0]} controls={isDetailView} autoPlay={false} className="w-full max-h-[500px]" onClick={t => { if (!isDetailView) t.preventDefault()}} />
          ) : (
             <img src={post.mediaUrls[0]} alt="Post content" className="w-full object-cover max-h-[500px]" />
          )}
        </div>
      )}

      {post.tags && post.tags.length > 0 && (
         <div className="flex flex-wrap gap-2 mb-4 cursor-pointer" onClick={(e) => { e.stopPropagation(); navigate(`/post/${post.id}`); }}>
            {post.tags.map((tag: string) => (
               <span key={tag} className="text-xs font-medium text-vibely-neon-purple bg-vibely-neon-purple/10 px-2.5 py-1 rounded-full border border-vibely-neon-purple/20">
                  #{tag}
               </span>
            ))}
         </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-white/5 text-gray-400">
         <button onClick={handleLike} className={cn("flex items-center space-x-2 transition-colors group", hasLiked ? "text-vibely-neon-pink" : "hover:text-vibely-neon-pink")}>
            <div className={cn("p-2 rounded-full", hasLiked ? "bg-vibely-neon-pink/10" : "group-hover:bg-vibely-neon-pink/10")}>
               <Heart className={cn("w-5 h-5", hasLiked && "fill-current")} />
            </div>
            <span className="text-sm font-medium">{post.likesCount || 0}</span>
         </button>
         <button onClick={(e) => { e.stopPropagation(); if (!isDetailView) navigate(`/post/${post.id}`); }} className="flex items-center space-x-2 hover:text-vibely-neon-blue transition-colors group">
            <div className="p-2 rounded-full group-hover:bg-vibely-neon-blue/10"><MessageCircle className="w-5 h-5" /></div>
            <span className="text-sm font-medium">{post.commentsCount || 0}</span>
         </button>
         <button onClick={handleShare} className="flex items-center space-x-2 hover:text-green-400 transition-colors group relative">
            <div className="p-2 rounded-full group-hover:bg-green-400/10"><Share2 className="w-5 h-5" /></div>
         </button>
         <button onClick={handleBookmark} className={cn("flex items-center space-x-2 group transition-colors", hasBookmarked ? "text-yellow-400" : "hover:text-yellow-400")}>
            <div className={cn("p-2 rounded-full", hasBookmarked ? "bg-yellow-400/10" : "group-hover:bg-yellow-400/10")}>
               <Bookmark className={cn("w-5 h-5", hasBookmarked && "fill-current")} />
            </div>
         </button>
      </div>

      {comments.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
          {!isDetailView && post.commentsCount > 3 && (
             <button onClick={() => navigate(`/post/${post.id}`)} className="text-sm text-gray-500 hover:text-white transition-colors block pb-1">
               View all {post.commentsCount} comments
             </button>
          )}
          {comments.map((comment) => (
            <div key={comment.id} className="flex space-x-3">
              <img src={comment.authorPhoto} className="w-8 h-8 rounded-full" alt={comment.authorName} />
              <div className="bg-white/5 rounded-xl px-3 py-2 flex-1 relative group">
                 <p className="text-xs font-semibold text-white mb-0.5">{comment.authorName}</p>
                 <p className="text-sm text-gray-300">{comment.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Comment Input */}
      <div className="mt-4 flex items-center space-x-3">
        <img src={currentUser?.photoURL} className="w-8 h-8 rounded-full" alt="You" />
        <form onSubmit={submitComment} className="flex-1 flex items-center bg-white/5 rounded-full border border-white/10 px-4 py-1.5 focus-within:border-vibely-neon-blue/50 transition-colors">
          <input 
            type="text" 
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-gray-500 px-1 py-1"
          />
          <button type="submit" disabled={!newComment.trim() || isSubmittingComment} className="text-vibely-neon-blue disabled:opacity-30 p-1 rounded-full hover:bg-vibely-neon-blue/10 transition-colors">
             <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={() => !isDeleting && setShowDeleteConfirm(false)}
               className="absolute inset-0 bg-black/80 backdrop-blur-sm"
             />
             <motion.div
               initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
               className="relative bg-[#18181b] border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl"
             >
               <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-6 h-6 text-red-500" />
               </div>
               <h3 className="text-xl font-bold text-center text-white mb-2">Delete Post?</h3>
               <p className="text-gray-400 text-center text-sm mb-6">
                 This action cannot be undone. This post will be permanently removed from your profile and the feed.
               </p>
               <div className="flex space-x-3">
                  <button 
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isDeleting}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-300 bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg hover:shadow-red-500/20 transition-all disabled:opacity-50 flex items-center justify-center"
                  >
                    {isDeleting ? (
                       <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                       "Delete"
                    )}
                  </button>
               </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toastMessage && (
           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: -20 }}
             className="fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 bg-green-500/90 text-white rounded-full text-sm font-medium shadow-lg z-50 backdrop-blur-md"
           >
              {toastMessage}
           </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  if (isDetailView) {
    return (
       <div className="glass-panel rounded-2xl p-5 mb-6">
         {postContent}
       </div>
    );
  }

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
      className="glass-panel rounded-2xl p-5"
    >
      {postContent}
    </motion.div>
  );
}
