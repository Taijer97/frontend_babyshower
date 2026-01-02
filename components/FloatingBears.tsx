import React, { useEffect, useState } from 'react';

interface BearData {
  id: number;
  left: number;
  top: number;
  scale: number;
  rotation: number;
  delay: number;
  duration: number;
}

export const FloatingBears: React.FC = () => {
  const [bears, setBears] = useState<BearData[]>([]);

  useEffect(() => {
    // Definimos zonas específicas (rangos de % en X e Y) para que los osos
    // estén bien distribuidos y no se amontonen.
    const zones = [
      { xMin: 5, xMax: 20, yMin: 5, yMax: 20 },    // Arriba Izquierda
      { xMin: 80, xMax: 95, yMin: 5, yMax: 25 },   // Arriba Derecha
      { xMin: 40, xMax: 60, yMin: 10, yMax: 30 },  // Arriba Centro
      
      { xMin: 2, xMax: 15, yMin: 40, yMax: 60 },   // Medio Izquierda
      { xMin: 85, xMax: 98, yMin: 40, yMax: 60 },  // Medio Derecha
      
      { xMin: 10, xMax: 30, yMin: 75, yMax: 90 },  // Abajo Izquierda
      { xMin: 70, xMax: 90, yMin: 75, yMax: 90 },  // Abajo Derecha
      { xMin: 40, xMax: 60, yMin: 85, yMax: 95 },  // Abajo Centro
    ];

    const newBears: BearData[] = zones.map((zone, i) => ({
      id: i,
      // Posición aleatoria DENTRO de su zona asignada
      left: Math.random() * (zone.xMax - zone.xMin) + zone.xMin,
      top: Math.random() * (zone.yMax - zone.yMin) + zone.yMin,
      
      scale: Math.random() * 0.4 + 1.0, // Escala entre 1.0 y 1.4 (grandes y visibles)
      rotation: Math.random() * 20 - 10, // Rotación ligera
      delay: Math.random() * 5,
      duration: Math.random() * 10 + 15, // Flotación lenta
    }));

    setBears(newBears);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden h-full w-full select-none">
      {bears.map((bear) => (
        <div
          key={bear.id}
          className="absolute opacity-70 text-amber-400 drop-shadow-md"
          style={{
            left: `${bear.left}%`,
            top: `${bear.top}%`,
            transform: `scale(${bear.scale}) rotate(${bear.rotation}deg)`,
            animation: `floatBear ${bear.duration}s ease-in-out infinite alternate`,
            animationDelay: `-${bear.delay}s`
          }}
        >
          {/* Simple SVG Teddy Bear */}
          <svg width="120" height="120" viewBox="0 0 100 100" fill="currentColor">
            {/* Ears */}
            <circle cx="25" cy="25" r="12" />
            <circle cx="75" cy="25" r="12" />
            {/* Head */}
            <circle cx="50" cy="40" r="30" />
            {/* Body */}
            <ellipse cx="50" cy="75" rx="35" ry="30" />
            {/* Arms */}
            <circle cx="20" cy="60" r="10" />
            <circle cx="80" cy="60" r="10" />
            {/* Feet */}
            <circle cx="35" cy="95" r="12" />
            <circle cx="65" cy="95" r="12" />
            {/* Face details (lighter) */}
            <circle cx="40" cy="35" r="3" fill="black" opacity="0.3" />
            <circle cx="60" cy="35" r="3" fill="black" opacity="0.3" />
            <ellipse cx="50" cy="45" rx="8" ry="6" fill="white" opacity="0.4" />
            <circle cx="50" cy="43" r="2" fill="black" opacity="0.3" />
          </svg>
        </div>
      ))}
      <style>{`
        @keyframes floatBear {
          0% { transform: translateY(0px) rotate(${bears[0]?.rotation || 0}deg) scale(${bears[0]?.scale || 1}); }
          100% { transform: translateY(-25px) rotate(${bears[0]?.rotation || 0}deg) scale(${bears[0]?.scale || 1}); }
        }
      `}</style>
    </div>
  );
};