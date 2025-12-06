
import React, { useState } from 'react';
import { GameItem } from '../types';
import { playCorrectSound, playWrongSound } from '../services/audioService';

interface BubbleProps {
  item: GameItem;
  onPop: (item: GameItem) => void;
  style?: React.CSSProperties;
}

const Bubble = React.forwardRef<HTMLDivElement, BubbleProps>(({ item, onPop, style }, ref) => {
  const [shake, setShake] = useState(false);
  const [popping, setPopping] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent clicking multiple
    if (popping) return;

    if (item.isCorrect) {
      playCorrectSound();
      setPopping(true);
      // Wait for animation
      setTimeout(() => onPop(item), 300);
    } else {
      playWrongSound();
      setShake(true);
      setTimeout(() => setShake(false), 400);
    }
  };

  return (
    <div
      ref={ref}
      className={`absolute select-none cursor-pointer will-change-transform ${shake ? 'animate-shake' : ''}`}
      style={{
        ...style,
        width: item.radius * 2,
        height: item.radius * 2,
        transition: popping ? 'transform 0.3s ease-in, opacity 0.3s' : 'none',
        transform: popping ? 'scale(1.5)' : undefined,
        opacity: popping ? 0 : 1,
      }}
      onPointerDown={handleClick} // Better response than click on mobile
    >
        {/* Bubble Visual */}
        <div className="w-full h-full rounded-full bg-gradient-to-br from-white/70 to-sky-300/30 backdrop-blur-[2px] border border-white/80 shadow-[inset_0_4px_10px_rgba(255,255,255,0.8),0_4px_10px_rgba(0,0,0,0.1)] flex flex-col items-center justify-center text-center overflow-hidden group hover:scale-105 transition-transform duration-200">
          
          {/* Shine reflection */}
          <div className="absolute top-[10%] left-[15%] w-[35%] h-[20%] bg-gradient-to-b from-white to-transparent rounded-full opacity-80 blur-[1px]"></div>
          
          {/* Text Content */}
          <div className="relative z-10">
              <span className="block text-lg sm:text-xl font-bold text-slate-800 drop-shadow-sm font-cartoon leading-none">
                {item.pinyin}
              </span>
              <span className="block text-2xl sm:text-3xl font-black text-slate-900 mt-1 drop-shadow-sm leading-none">
                {item.char}
              </span>
          </div>
        </div>
    </div>
  );
});

export default Bubble;
