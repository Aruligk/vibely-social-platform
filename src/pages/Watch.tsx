import React from 'react';
import { PlaySquare, ThumbsUp, MessageSquare, Share2, MoreVertical, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { formatTimeAgo } from '../lib/utils';

export default function Watch() {
  const watchData = Array.from({ length: 6 }).map((_, i) => ({
     id: i,
     title: `The Future of Generative AI | Vibely Tech Series 202${i}`,
     thumbnail: `https://picsum.photos/seed/watch${i}/800/450`,
     channel: `Tech Vibe ${i}`,
     avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=chan${i}`,
     views: Math.floor(Math.random() * 900) + 'K',
     time: Date.now() - (Math.random() * 1000 * 60 * 60 * 24 * 30), // Random time up to 30 days ago,
     duration: '14:23'
  }));

  const mainVideo = watchData[0];

  return (
    <div className="flex flex-col xl:flex-row gap-6 pb-20">
       {/* Main Player Area */}
       <div className="flex-1 space-y-4">
          <div className="glass-panel overflow-hidden rounded-2xl aspect-video relative group flex items-center justify-center cursor-pointer border border-white/10 shadow-2xl shadow-vibely-neon-purple/5">
             <img src={mainVideo.thumbnail} alt="" className="w-full h-full object-cover opacity-60" />
             <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                <div className="w-20 h-20 bg-vibely-neon-purple/80 backdrop-blur-md rounded-full flex items-center justify-center pl-2 group-hover:scale-110 transition-transform">
                   <PlaySquare className="w-10 h-10 text-white" />
                </div>
             </div>
             
             {/* Player Controls Mock */}
             <div className="absolute bottom-0 inset-x-0 h-12 bg-gradient-to-t from-black/80 to-transparent flex items-end px-4 pb-4 opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="w-full h-1 bg-white/20 rounded-full cursor-pointer relative">
                    <div className="absolute left-0 top-0 bottom-0 w-1/3 bg-vibely-neon-purple rounded-full" />
                 </div>
             </div>
          </div>

          <div className="pt-2">
             <h1 className="text-2xl font-bold text-white font-display leading-tight">{mainVideo.title}</h1>
             
             <div className="flex flex-col sm:flex-row justify-between sm:items-center mt-4 gap-4">
                <div className="flex items-center space-x-4">
                   <img src={mainVideo.avatar} className="w-12 h-12 rounded-full" alt="" />
                   <div>
                      <h3 className="text-white font-bold text-lg">{mainVideo.channel}</h3>
                      <p className="text-gray-400 text-sm">2.4M Subscribers</p>
                   </div>
                   <button className="bg-white text-black font-bold px-4 py-2 rounded-full hover:bg-gray-200 transition-colors ml-4">
                      Subscribe
                   </button>
                </div>
                
                <div className="flex items-center space-x-2">
                   <div className="flex bg-white/10 rounded-full overflow-hidden">
                      <button className="flex items-center space-x-2 px-4 py-2 hover:bg-white/10 transition-colors border-r border-white/10">
                         <ThumbsUp className="w-5 h-5 text-white" />
                         <span className="text-white font-medium">45K</span>
                      </button>
                      <button className="px-4 py-2 hover:bg-white/10 transition-colors">
                         <ThumbsUp className="w-5 h-5 text-white transform rotate-180" />
                      </button>
                   </div>
                   <button className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 transition-colors px-4 py-2 rounded-full">
                      <Share2 className="w-5 h-5 text-white" />
                      <span className="text-white font-medium">Share</span>
                   </button>
                   <button className="bg-white/10 hover:bg-white/20 transition-colors p-2 rounded-full">
                      <MoreVertical className="w-5 h-5 text-white" />
                   </button>
                </div>
             </div>

             {/* Description Box */}
             <div className="mt-6 bg-white/5 rounded-2xl p-4 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                <div className="flex space-x-2 text-sm font-bold text-white mb-2">
                   <span>{mainVideo.views} views</span>
                   <span>{formatTimeAgo(mainVideo.time)}</span>
                   <span className="text-vibely-neon-blue font-medium">#VibelyTech</span>
                </div>
                <p className="text-gray-300 text-sm">
                   Join us in this exclusive session where we explore the bleeding edge of Generative AI. We dissect how Large Language Models are reshaping software engineering, content creation, and global communication...
                   <span className="font-bold text-white ml-2 block mt-2">Show more</span>
                </p>
             </div>
          </div>
       </div>

       {/* Recommendations Column */}
       <div className="w-full xl:w-96 space-y-4">
          <h3 className="text-lg font-bold text-white mb-4">Up next</h3>
          {watchData.slice(1).map((video) => (
             <motion.div 
               whileHover={{ scale: 1.02 }}
               key={video.id} 
               className="flex gap-3 cursor-pointer group"
             >
                <div className="w-40 aspect-video rounded-xl overflow-hidden relative border border-white/10">
                   <img src={video.thumbnail} alt="" className="w-full h-full object-cover group-hover:opacity-80 transition-opacity" />
                   <div className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-xs font-bold text-white">
                      {video.duration}
                   </div>
                </div>
                <div className="flex-1 py-1">
                   <h4 className="text-white font-medium text-sm line-clamp-2 leading-tight group-hover:text-vibely-neon-blue transition-colors">
                      {video.title}
                   </h4>
                   <p className="text-gray-400 text-xs mt-1">{video.channel}</p>
                   <p className="text-gray-400 text-xs">{video.views} views • {formatTimeAgo(video.time)}</p>
                </div>
             </motion.div>
          ))}
       </div>
    </div>
  );
}
