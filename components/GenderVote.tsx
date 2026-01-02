import React from 'react';
import { User, Heart } from 'lucide-react';
import { VoteStats } from '../types';

interface GenderVoteProps {
  stats: VoteStats;
  userVote: 'boy' | 'girl' | null;
  onVote: (vote: 'boy' | 'girl') => void;
}

export const GenderVote: React.FC<GenderVoteProps> = ({ stats, userVote, onVote }) => {
  const { boy, girl, total } = stats;
  
  // Calculate percentages safely
  const boyPercent = total === 0 ? 0 : Math.round((boy / total) * 100);
  const girlPercent = total === 0 ? 0 : Math.round((girl / total) * 100);

  const hasVoted = userVote !== null;

  return (
    <div className="max-w-3xl mx-auto px-4 mb-20">
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border-4 border-white">
        <div className="p-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">¿Qué será?</h2>
          <p className="text-gray-500 mb-8">¡Únete a un equipo y haz tu predicción!</p>

          {!hasVoted ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Team Boy Button */}
              <button 
                onClick={() => onVote('boy')}
                className="group relative overflow-hidden rounded-2xl p-6 bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <User size={100} className="text-blue-600" />
                </div>
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform">
                    <span className="text-3xl">👶</span>
                  </div>
                  <h3 className="text-2xl font-bold text-blue-800 mb-1">Team Niño</h3>
                  <span className="text-blue-600 font-semibold">¡Será varoncito!</span>
                </div>
              </button>

              {/* Team Girl Button */}
              <button 
                onClick={() => onVote('girl')}
                className="group relative overflow-hidden rounded-2xl p-6 bg-pink-50 hover:bg-pink-100 border-2 border-pink-200 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Heart size={100} className="text-pink-600" />
                </div>
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-16 h-16 bg-pink-500 rounded-full flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform">
                    <span className="text-3xl">🎀</span>
                  </div>
                  <h3 className="text-2xl font-bold text-pink-800 mb-1">Team Niña</h3>
                  <span className="text-pink-600 font-semibold">¡Será mujercita!</span>
                </div>
              </button>
            </div>
          ) : (
            <div className="animate-[fadeIn_0.5s_ease-out]">
              <div className="mb-8 p-4 bg-gray-50 rounded-xl inline-block shadow-inner">
                <span className="text-lg text-gray-700">
                  Tu voto: <span className={`font-bold ${userVote === 'boy' ? 'text-blue-600' : 'text-pink-600'}`}>
                    {userVote === 'boy' ? 'Team Niño 💙' : 'Team Niña 💖'}
                  </span>
                </span>
              </div>

              {/* Results Bars */}
              <div className="space-y-6">
                {/* Boy Bar */}
                <div>
                  <div className="flex justify-between text-sm font-bold text-blue-800 mb-1">
                    <span>Niño</span>
                    <span>{boyPercent}% ({boy})</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-blue-400 h-full rounded-full transition-all duration-1000 ease-out flex items-center justify-end px-2"
                      style={{ width: `${boyPercent}%` }}
                    >
                    </div>
                  </div>
                </div>

                {/* Girl Bar */}
                <div>
                  <div className="flex justify-between text-sm font-bold text-pink-800 mb-1">
                    <span>Niña</span>
                    <span>{girlPercent}% ({girl})</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-pink-400 h-full rounded-full transition-all duration-1000 ease-out flex items-center justify-end px-2"
                      style={{ width: `${girlPercent}%` }}
                    >
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-6 text-sm text-gray-400 italic">
                Gracias por participar. ¡Pronto lo sabremos!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};