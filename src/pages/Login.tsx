import React, { useState } from 'react';
import { loginWithGoogle } from '../lib/firebase';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-vibely-neon-purple/20 rounded-full blur-[120px] pointer-events-none" />
      
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-panel rounded-3xl p-8 relative z-10 text-center"
      >
        <h1 className="text-5xl font-display font-bold text-gradient mb-2">Vibely</h1>
        <p className="text-gray-400 mb-8">Next generation social ecosystem</p>
        
        <div className="space-y-4">
          <button 
            onClick={handleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-3 bg-white text-black py-4 rounded-xl font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-6 h-6" />
            <span>Continue with Google</span>
          </button>
          
          <p className="text-xs text-gray-500 mt-6 pt-6 border-t border-white/10">
            By signing in, you agree to our Terms of Service & Privacy Policy.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
