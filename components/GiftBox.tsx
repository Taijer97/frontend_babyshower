import React, { useState } from 'react';
import { GiftBoxProps } from '../types';

export const GiftBox: React.FC<GiftBoxProps> = ({ label, icon, lines, color }) => {
  const [isOpen, setIsOpen] = useState(false);

  const colorClasses = {
    blue: 'bg-blue-200 border-blue-300 text-blue-800',
    pink: 'bg-pink-200 border-pink-300 text-pink-800',
    yellow: 'bg-yellow-200 border-yellow-300 text-yellow-800',
    green: 'bg-green-200 border-green-300 text-green-800',
  };

  const selectedColor = colorClasses[color];

  return (
    <div className="flex flex-col items-center">
      <div 
        className="relative w-64 h-64 perspective-1000 cursor-pointer group z-10"
        onClick={() => setIsOpen(true)}
      >
        <div className={`relative w-full h-full transition-all duration-700 transform-style-3d ${isOpen ? 'translate-y-12' : ''}`}>
          
          {/* Lid */}
          <div 
            className={`absolute top-0 left-0 w-full h-1/3 z-30 transition-all duration-700 origin-top ${selectedColor} border-4 rounded-t-lg shadow-lg flex items-center justify-center
              ${isOpen ? 'rotate-x-110 -translate-y-24 opacity-0' : 'translate-y-0'}`}
            style={{ transformOrigin: 'top center' }}
          >
            <div className="w-full h-4 bg-white opacity-50 absolute top-1/2 -translate-y-1/2"></div>
            <div className="h-full w-4 bg-white opacity-50 absolute left-1/2 -translate-x-1/2"></div>
          </div>

          {/* Box Body */}
          <div className={`absolute bottom-0 left-0 w-full h-2/3 ${selectedColor} border-4 border-t-0 rounded-b-lg shadow-xl flex items-center justify-center z-20`}>
            <div className="h-full w-4 bg-white opacity-50 absolute left-1/2 -translate-x-1/2"></div>
            {/* Label when closed */}
            <div className={`absolute bottom-4 font-bold text-lg uppercase tracking-wider transition-opacity duration-300 ${isOpen ? 'opacity-0' : 'opacity-100'}`}>
              {label}
            </div>
          </div>

          {/* Hidden Content (Revealed) */}
          {/* Increased translation to -translate-y-44 to ensure full visibility */}
          <div 
            className={`absolute top-2 left-2 right-2 bottom-0 bg-white rounded-lg shadow-2xl border-2 border-gray-100 p-4 flex flex-col items-center justify-center text-center z-10 transition-all duration-700 ease-in-out
            ${isOpen ? '-translate-y-44 opacity-100 scale-100' : 'translate-y-0 opacity-0 scale-90'}`}
          >
            <div className="text-4xl mb-3 text-gray-600 animate-bounce">
              {icon}
            </div>
            <h3 className="font-bold text-xl mb-3 text-gray-800 border-b border-gray-100 pb-2 w-full">{label}</h3>
            <div className="space-y-1 w-full overflow-y-auto max-h-[120px]">
              {lines.map((line, idx) => (
                <p key={idx} className="text-gray-600 text-sm font-medium leading-relaxed break-words">{line}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-8 text-gray-400 text-sm animate-pulse font-medium tracking-wide">
        {isOpen ? '¡Sorpresa!' : 'Toca para abrir'}
      </p>
    </div>
  );
};
