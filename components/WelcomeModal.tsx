import React, { useState, useEffect } from 'react';
import { Gift } from 'lucide-react';

interface WelcomeModalProps {
  guestName: string | null;
  onOpen: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ guestName, onOpen }) => {
  const [shakes, setShakes] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  const REQUIRED_CLICKS = 1;

  const handleInteraction = () => {
    if (isOpening || isAnimating) return;

    const newShakes = shakes + 1;
    setShakes(newShakes);
    setIsAnimating(true);

    // Reset animation flag after CSS animation completes
    setTimeout(() => setIsAnimating(false), 500);

    if (newShakes >= REQUIRED_CLICKS) {
      setTimeout(() => {
        setIsOpening(true);
        // Wait for opening animation before unmounting
        setTimeout(onOpen, 1000);
      }, 500);
    }
  };

  const progress = Math.min((shakes / REQUIRED_CLICKS) * 100, 100);

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-purple-900/90 via-blue-900/90 to-pink-900/90 backdrop-blur-sm transition-opacity duration-1000 ${isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      <div className="text-center p-4 max-w-md w-full flex flex-col items-center">
        
        {/* Welcome Text */}
        <div className={`mb-8 text-white transition-all duration-500 ${isOpening ? '-translate-y-20 opacity-0' : 'translate-y-0'}`}>
          <h1 className="text-3xl md:text-5xl font-bold mb-2 drop-shadow-lg">
            ¡Hola {guestName || 'Invitado'}!
          </h1>
          <p className="text-lg md:text-xl text-purple-100 font-medium">
            Tienes una sorpresa esperando...
          </p>
          <p className="text-sm text-purple-200 mt-2 animate-pulse">
            (Toca la caja para abrirla)
          </p>
        </div>

        {/* Interactive Box */}
        <div 
          onClick={handleInteraction}
          className={`relative w-64 h-64 cursor-pointer transition-transform duration-100 select-none
            ${isAnimating && !isOpening ? 'animate-shake' : ''}
            ${isOpening ? 'scale-110' : 'hover:scale-105'}
          `}
        >
          {/* Lid */}
          <div className={`absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-t-xl z-20 shadow-2xl border-b-8 border-black/10 flex items-center justify-center transition-all duration-1000 ease-in-out
            ${isOpening ? '-translate-y-64 rotate-12 opacity-0' : 'translate-y-0'}
          `}>
             {/* Ribbon Horizontal */}
             <div className="absolute w-full h-6 bg-yellow-400/90 shadow-sm top-1/2 -translate-y-1/2"></div>
             {/* Ribbon Vertical */}
             <div className="absolute h-full w-6 bg-yellow-400/90 shadow-sm left-1/2 -translate-x-1/2"></div>
             {/* Bow */}
             <div className="absolute -top-12 text-yellow-400 drop-shadow-md">
               <Gift size={80} strokeWidth={1.5} />
             </div>
          </div>

          {/* Box Body */}
          <div className={`absolute bottom-0 left-0 w-full h-48 bg-gradient-to-r from-purple-600 to-pink-600 rounded-b-xl z-10 shadow-2xl flex items-center justify-center transition-all duration-700
             ${isOpening ? 'translate-y-20 opacity-0' : 'translate-y-0'}
          `}>
             {/* Ribbon Vertical */}
             <div className="absolute h-full w-6 bg-yellow-400/90 left-1/2 -translate-x-1/2"></div>
          </div>
          
          {/* Light Glow behind */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/20 blur-3xl rounded-full -z-10 animate-pulse"></div>
        </div>

        {/* Progress Bar */}
        <div className={`mt-12 w-48 h-2 bg-gray-700/50 rounded-full overflow-hidden transition-opacity duration-500 ${isOpening ? 'opacity-0' : 'opacity-100'}`}>
          <div 
            className="h-full bg-gradient-to-r from-yellow-400 to-pink-400 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

      </div>

      <style>{`
        @keyframes shake {
          0% { transform: translateX(0) rotate(0); }
          25% { transform: translateX(-10px) rotate(-5deg); }
          50% { transform: translateX(10px) rotate(5deg); }
          75% { transform: translateX(-10px) rotate(-5deg); }
          100% { transform: translateX(0) rotate(0); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
};
