import React, { useState, useEffect, useCallback } from 'react';
import { BalloonData } from '../types';

const COLORS = [
  'bg-red-400', 'bg-blue-400', 'bg-green-400', 
  'bg-yellow-400', 'bg-purple-400', 'bg-pink-400'
];

export const FloatingBalloons: React.FC = () => {
  const [balloons, setBalloons] = useState<BalloonData[]>([]);
  const [poppedIds, setPoppedIds] = useState<Set<number>>(new Set());

  // Initialize random balloons
  useEffect(() => {
    const newBalloons: BalloonData[] = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      left: Math.floor(Math.random() * 90) + 5, // 5% to 95% width
      delay: Math.random() * 5,
      speed: Math.random() * 10 + 10, // 10s to 20s float duration
      scale: Math.random() * 0.5 + 0.8, // 0.8x to 1.3x scale
    }));
    setBalloons(newBalloons);
  }, []);

  const popBalloon = (id: number) => {
    setPoppedIds(prev => {
      const newSet = new Set(prev);
      newSet.add(id);
      return newSet;
    });

    // Play a gentle pop sound if desired, or just visual feedback
    const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-balloon-pop-burst-3069.mp3');
    audio.volume = 0.3;
    audio.play().catch(() => {}); // Ignore interaction errors
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden h-full w-full">
      {balloons.map((b) => {
        if (poppedIds.has(b.id)) return null;

        return (
          <div
            key={b.id}
            onClick={() => popBalloon(b.id)}
            className={`absolute bottom-[-100px] cursor-pointer pointer-events-auto transition-transform active:scale-95 hover:brightness-110`}
            style={{
              left: `${b.left}%`,
              animation: `floatUp ${b.speed}s linear infinite`,
              animationDelay: `-${b.delay}s`, // Negative delay to start mid-animation
              transform: `scale(${b.scale})`,
            }}
          >
            {/* Balloon Body */}
            <div className={`w-20 h-24 rounded-[50%] ${b.color} opacity-80 shadow-lg relative flex items-center justify-center`}>
              <div className="absolute top-4 right-5 w-3 h-6 bg-white opacity-40 rounded-[50%] rotate-[-45deg]"></div>
            </div>
            {/* Balloon String */}
            <div className="w-[1px] h-24 bg-gray-400 mx-auto mt-[-5px]"></div>
          </div>
        );
      })}
      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
          10% { opacity: 0.8; }
          90% { opacity: 0.8; }
          100% { transform: translateY(-120vh) rotate(10deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};