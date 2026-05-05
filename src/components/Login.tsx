import { loginWithGoogle } from '../lib/firebase';
import { LogIn } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white p-12 rounded-[32px] shadow-sm text-center"
      >
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-blue-200">
          <LogIn className="text-white w-8 h-8" />
        </div>
        <h1 className="text-3xl font-light tracking-tight text-gray-900 mb-2">EcoTrack</h1>
        <p className="text-gray-500 mb-10 font-light">Gérez vos dépenses et économisez pour demain.</p>
        
        <button
          onClick={loginWithGoogle}
          className="w-full py-4 px-6 bg-gray-900 text-white rounded-2xl font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-3 active:scale-[0.98]"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/layout/google.svg" alt="Google" className="w-5 h-5 bg-white rounded-full p-0.5" />
          Se connecter avec Google
        </button>
        
        <p className="mt-8 text-xs text-gray-400 font-light uppercase tracking-widest leading-relaxed">
          Commencez à optimiser votre budget dès aujourd'hui.
        </p>
      </motion.div>
    </div>
  );
}
