import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 bg-[#050505] flex flex-col items-center justify-center overflow-hidden z-[9999]">
      {/* Background Decorative Glows */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 0.15, scale: 1 }}
          transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500 rounded-full blur-[120px]"
        />
      </div>

      <div className="relative text-center">
        {/* Massive Logo Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.2, y: 50, rotate: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          transition={{ 
            duration: 1.2, 
            ease: [0.16, 1, 0.3, 1], // Custom cinematic spring-like ease
            delay: 0.2 
          }}
          className="mb-12 relative group"
        >
          <motion.img 
            src="/logo.png" 
            alt="Ikra Fancy" 
            className="w-[400px] md:w-[600px] lg:w-[800px] object-contain drop-shadow-[0_20px_50px_rgba(254,189,105,0.3)] filter contrast-[1.1] brightness-[1.1]"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          />
          
          {/* Logo Under-Glow */}
          <motion.div 
            className="absolute inset-0 bg-brand-500/10 blur-[60px] rounded-full -z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.5] }}
            transition={{ delay: 1, duration: 2 }}
          />
        </motion.div>

        {/* Text Fade-In */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="space-y-8"
        >
          <div className="space-y-2">
            <h1 className="text-white text-3xl md:text-5xl font-black tracking-widest uppercase">
              The Queen of Fancy
            </h1>
            <p className="text-dark-400 text-lg md:text-xl tracking-[0.3em] font-light">
              Premium E-Commerce Experience
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.1, backgroundColor: '#f3a847' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/home')}
            className="bg-brand-500 text-dark-950 px-12 py-4 rounded-full font-black text-xl tracking-widest uppercase shadow-[0_0_30px_rgba(254,189,105,0.5)] transition-shadow hover:shadow-[0_0_50px_rgba(254,189,105,0.8)]"
          >
            Enter Shop
          </motion.button>
        </motion.div>
      </div>

      {/* Decorative footer line */}
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: '100px' }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-12 h-1 bg-brand-500 rounded-full"
      />
    </div>
  );
}
