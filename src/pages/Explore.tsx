import React from 'react';
import { Search, TrendingUp, Hash, Users, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export default function Explore() {
  const trendingTopics = [
    { id: 1, label: '#VibelyLaunch', posts: '124K' },
    { id: 2, label: '#Futurism', posts: '89K' },
    { id: 3, label: '#Web3', posts: '45K' },
    { id: 4, label: '#AIArt', posts: '232K' },
    { id: 5, label: '#TechNews', posts: '12K' },
  ];

  const exploreGrid = Array.from({ length: 12 }).map((_, i) => ({
    id: i,
    image: `https://picsum.photos/seed/${i + 130}/400/400`,
    type: i % 5 === 0 ? 'large' : 'small'
  }));

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="sticky top-0 z-10 glass-panel rounded-2xl p-2 flex items-center mb-6">
        <Search className="w-5 h-5 text-gray-400 ml-3" />
        <input 
          type="text" 
          placeholder="Search creators, topics, or sounds..."
          className="flex-1 bg-transparent border-none text-white px-4 py-2 outline-none placeholder-gray-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Explore Grid */}
        <div className="md:col-span-2 space-y-6">
           <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
             {exploreGrid.map((item, idx) => (
                <div 
                  key={item.id} 
                  className={`relative rounded-xl overflow-hidden group cursor-pointer ${item.type === 'large' ? 'col-span-2 row-span-2' : ''}`}
                >
                   <img 
                     src={item.image} 
                     alt="Explore item" 
                     className="w-full h-full object-cover aspect-square hover:scale-105 transition-transform duration-500" 
                   />
                   <motion.div 
                     initial={{ opacity: 0 }}
                     whileHover={{ opacity: 1 }}
                     className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center space-y-2 opacity-0 group-hover:opacity-100 transition-opacity p-4 z-20"
                   >
                     <p className="text-white font-bold">@creator_{item.id}</p>
                     <div className="flex space-x-4 text-white text-sm">
                        <div className="flex items-center space-x-1"><span className="font-bold">{Math.floor(Math.random() * 1000)}</span> <span>Likes</span></div>
                        <div className="flex items-center space-x-1"><span className="font-bold">{Math.floor(Math.random() * 100)}</span> <span>Comments</span></div>
                     </div>
                   </motion.div>
                </div>
             ))}
           </div>
        </div>

        {/* Sidebar - Trending */}
        <div className="space-y-6">
           <div className="glass-panel rounded-2xl p-6">
             <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-vibely-neon-purple" />
                <span>Trending for you</span>
             </h2>
             
             <div className="space-y-4">
                {trendingTopics.map((topic, i) => (
                   <motion.div 
                     initial={{ opacity: 0, x: -10 }}
                     animate={{ opacity: 1, x: 0 }}
                     transition={{ delay: i * 0.1 }}
                     key={topic.id} 
                     className="flex justify-between items-center group cursor-pointer"
                   >
                      <div className="flex items-center space-x-3">
                         <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-vibely-neon-blue transition-colors">
                            <span className="text-sm font-bold">{i + 1}</span>
                         </div>
                         <div>
                            <p className="text-white font-medium group-hover:text-vibely-neon-blue transition-colors">{topic.label}</p>
                            <p className="text-xs text-gray-500">{topic.posts} posts</p>
                         </div>
                      </div>
                   </motion.div>
                ))}
             </div>
           </div>

           <div className="glass-panel rounded-2xl p-6">
             <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                <Users className="w-5 h-5 text-vibely-neon-pink" />
                <span>Suggested Creators</span>
             </h2>
             
             <div className="space-y-4">
                {[1,2,3].map((i) => (
                   <div key={i} className="flex justify-between items-center">
                     <div className="flex items-center space-x-3">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=suggested${i}`} alt="Creator" className="w-10 h-10 rounded-full bg-white/10" />
                        <div>
                          <p className="text-sm font-bold text-white">Creator {i}</p>
                          <p className="text-xs text-gray-400">@creator_{i}</p>
                        </div>
                     </div>
                     <button className="text-xs bg-white text-black px-3 py-1 rounded-full font-bold hover:bg-gray-200 transition-colors">
                        Follow
                     </button>
                   </div>
                ))}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
