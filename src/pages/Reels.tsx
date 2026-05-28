import React, { useState, useRef, useEffect } from 'react';
import { Heart, MessageCircle, Share2, MoreVertical, Music } from 'lucide-react';
import { motion } from 'motion/react';

const REELS_DATA = [
  {
    id: 1,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    author: '@creative_mind',
    description: 'Cinematic shots from my recent trip! 🚀 #cinematic #travel #vibes',
    likes: '234K',
    comments: '4.2K',
    song: 'Original Audio - Creative Mind',
  },
  {
    id: 2,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    author: '@tech_explorer',
    description: 'Testing the new gear in the wild. 🎥 #tech #filmmaking',
    likes: '89K',
    comments: '1.2K',
    song: 'Cyberpunk Vibes - SynthWave',
  },
  {
    id: 3,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    author: '@artisto',
    description: 'Working on some AI generated visuals. What do you think? 🎨 #aiart #future',
    likes: '512K',
    comments: '9.8K',
    song: 'Ethereal Voices - Soundscape',
  }
];

export default function Reels() {
  const [activeReel, setActiveReel] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
       if (!containerRef.current) return;
       const index = Math.round(containerRef.current.scrollTop / containerRef.current.clientHeight);
       if (index !== activeReel) {
          setActiveReel(index);
       }
    };
    
    const container = containerRef.current;
    if (container) {
       container.addEventListener('scroll', handleScroll);
       return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [activeReel]);

  return (
    <div 
      ref={containerRef}
      className="h-[calc(100vh-6rem)] md:h-[calc(100vh-4rem)] bg-black rounded-3xl overflow-y-scroll snap-y snap-mandatory relative"
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
       <style>{`
         ::-webkit-scrollbar { display: none; }
       `}</style>
       
       {REELS_DATA.map((reel, index) => (
         <ReelItem key={reel.id} reel={reel} isActive={index === activeReel} />
       ))}
    </div>
  );
}

function ReelItem({ reel, isActive }: { reel: any, isActive: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showReactionMenu, setShowReactionMenu] = useState(false);
  const [animatedEmojis, setAnimatedEmojis] = useState<{id: number, emoji: string, x: number}[]>([]);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);
  const emojiIdCounter = useRef(0);

  const EMOJIS = ['😂', '😮', '😍', '😢', '👏', '🔥'];

  useEffect(() => {
     if (isActive) {
        videoRef.current?.play().catch(e => console.log('Autoplay prevented', e));
        setIsPlaying(true);
     } else {
        videoRef.current?.pause();
        if (videoRef.current) {
           videoRef.current.currentTime = 0;
        }
        setIsPlaying(false);
     }
  }, [isActive]);

  const togglePlay = () => {
    if (isPlaying) {
      videoRef.current?.pause();
    } else {
      videoRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    pressTimer.current = setTimeout(() => {
       setShowReactionMenu(true);
    }, 400); // 400ms long press
  };

  const handlePointerUpOrLeave = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
    // If they just tapped and didn't trigger the long press, we can toggle play.
    // However, onClick already toggles play. We can let onClick handle it as long as we prevent default if menu opened?
    // Actually, if menu is showing, we should close it on click elsewhere.
  };
  
  const handleEmojiSelect = (emoji: string) => {
     setShowReactionMenu(false);
     const newEmoji = {
        id: emojiIdCounter.current++,
        emoji,
        x: Math.random() * 80 + 10 // 10% to 90%
     };
     setAnimatedEmojis(prev => [...prev, newEmoji]);
     
     // Remove emoji after animation completes
     setTimeout(() => {
        setAnimatedEmojis(prev => prev.filter(e => e.id !== newEmoji.id));
     }, 2000);
  };

  return (
    <div className="h-full w-full snap-start snap-always relative bg-black flex justify-center items-center overflow-hidden">
       <video 
         ref={videoRef}
         src={reel.videoUrl}
         className="h-full w-full md:w-auto md:max-w-md object-cover object-center cursor-pointer"
         loop
         playsInline
         muted // Muted to allow autoplay reliably for demo
         onClick={() => {
            if (showReactionMenu) setShowReactionMenu(false);
            else togglePlay();
         }}
         onPointerDown={handlePointerDown}
         onPointerUp={handlePointerUpOrLeave}
         onPointerLeave={handlePointerUpOrLeave}
       />
       
       {/* Animated Emojis floating up */}
       <div className="absolute inset-0 pointer-events-none overflow-hidden touch-none">
          {animatedEmojis.map(item => (
             <motion.div
               key={item.id}
               initial={{ opacity: 1, y: 100, scale: 0.5, x: `${item.x}vw` }}
               animate={{ opacity: 0, y: -500, scale: 2, x: `${item.x + (Math.random() * 20 - 10)}vw` }}
               transition={{ duration: 2, ease: "easeOut" }}
               className="absolute bottom-10 text-6xl drop-shadow-xl"
             >
                {item.emoji}
             </motion.div>
          ))}
       </div>

       {/* Reaction Menu Overlay */}
       {showReactionMenu && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
             <motion.div 
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-white/10 backdrop-blur-md rounded-full px-6 py-4 flex space-x-6 shadow-2xl border border-white/20"
             >
                {EMOJIS.map(emoji => (
                   <button
                     key={emoji}
                     onClick={(e) => { e.stopPropagation(); handleEmojiSelect(emoji); }}
                     className="text-4xl hover:scale-125 transition-transform origin-bottom"
                   >
                     {emoji}
                   </button>
                ))}
             </motion.div>
          </div>
       )}
       
       {/* UI Overlay */}
       <div className="absolute inset-x-0 bottom-0 top-0 pointer-events-none p-4 md:p-8 flex flex-col justify-end container max-w-4xl mx-auto">
          <div className="flex justify-between items-end mb-16 md:mb-4 pointer-events-auto">
             
             {/* Left side info */}
             <div className="flex-1 mr-12 text-white drop-shadow-md">
                <h3 className="font-bold text-lg mb-2">{reel.author}</h3>
                <p className="text-sm mb-3 text-gray-100">{reel.description}</p>
                <div className="flex items-center space-x-2 text-sm bg-black/30 w-max px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
                   <Music className="w-4 h-4" />
                   <span className="truncate max-w-[200px] animate-pulse">{reel.song}</span>
                </div>
             </div>

             {/* Right side buttons */}
             <div className="flex flex-col items-center space-y-6">
                <button className="flex flex-col items-center group">
                   <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-black/60 transition-colors">
                     <Heart className="w-6 h-6 text-white group-hover:text-vibely-neon-pink transition-colors" />
                   </div>
                   <span className="text-white text-xs mt-1 font-medium drop-shadow-md">{reel.likes}</span>
                </button>
                <button className="flex flex-col items-center group">
                   <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-black/60 transition-colors">
                     <MessageCircle className="w-6 h-6 text-white" />
                   </div>
                   <span className="text-white text-xs mt-1 font-medium drop-shadow-md">{reel.comments}</span>
                </button>
                <button className="flex flex-col items-center group">
                   <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-black/60 transition-colors">
                     <Share2 className="w-6 h-6 text-white" />
                   </div>
                   <span className="text-white text-xs mt-1 font-medium drop-shadow-md">Share</span>
                </button>
                <button className="flex flex-col items-center group pt-4">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${reel.id}`} alt="Audio" className="w-10 h-10 rounded-full border-2 border-white animate-spin-slow bg-vibely-bg" />
                </button>
             </div>
          </div>
       </div>

       {/* Play/Pause Indicator (brief animation) */}
       {!isPlaying && (
         <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-20 h-20 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-md">
               <div className="w-0 h-0 border-t-[15px] border-t-transparent border-l-[25px] border-l-white border-b-[15px] border-b-transparent ml-2" />
            </div>
         </div>
       )}
    </div>
  );
}
