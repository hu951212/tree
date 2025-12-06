
import React from 'react';
import { Apple } from '../types';

interface TreeProps {
  apples: Apple[];
}

// Optimized slots ensuring apples are clearly visible against green foliage
const APPLE_SLOTS = [
    // Center cluster (High visibility)
    {x: 250, y: 180}, {x: 200, y: 220}, {x: 300, y: 220}, 
    {x: 250, y: 260}, {x: 150, y: 250}, {x: 350, y: 250},

    // Upper canopy
    {x: 250, y: 120}, {x: 190, y: 160}, {x: 310, y: 160},

    // Lower canopy
    {x: 250, y: 320}, {x: 180, y: 300}, {x: 320, y: 300}, 
    {x: 130, y: 330}, {x: 370, y: 330}, {x: 220, y: 360}, {x: 280, y: 360}
];

const Tree: React.FC<TreeProps> = ({ apples }) => {
  return (
    <div className="relative w-[360px] h-[480px] md:w-[600px] md:h-[800px] pointer-events-none z-0">
        
        {/* Realistic SVG Tree with Larger Canopy */}
        <svg viewBox="0 0 500 600" className="w-full h-full filter drop-shadow-xl" preserveAspectRatio="xMidYMax meet">
          <defs>
            <linearGradient id="trunkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5D4037" />
              <stop offset="40%" stopColor="#8D6E63" />
              <stop offset="100%" stopColor="#4E342E" />
            </linearGradient>
            
            <radialGradient id="leafGradientDark" cx="40%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#43A047" />
              <stop offset="100%" stopColor="#1B5E20" />
            </radialGradient>
            
            <radialGradient id="leafGradientLight" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#A5D6A7" />
              <stop offset="100%" stopColor="#388E3C" />
            </radialGradient>

            {/* Apple Gradient - Brighter */}
            <radialGradient id="appleGradient" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ff7070" />
                <stop offset="40%" stopColor="#ff0000" />
                <stop offset="100%" stopColor="#990000" />
            </radialGradient>
          </defs>

          {/* Trunk - Thicker and wider base */}
          <path
            d="M250,600 
               C200,580 160,590 120,600 L130,550
               C150,500 180,450 190,380 
               C160,340 120,320 100,280 
               C140,290 190,320 210,360 
               C220,320 200,220 170,160 
               C220,220 240,280 250,330
               C260,280 280,220 330,160
               C300,220 280,320 290,360
               C310,320 360,290 400,280
               C380,320 340,340 310,380
               C320,450 350,500 370,550 L380,600
               C340,590 300,580 250,600 Z"
            fill="url(#trunkGradient)"
          />

          {/* Leaves - Massive Canopy */}
          <g transform="translate(0, 0)">
             {/* Back Layer (Darker/Bigger) */}
             <circle cx="130" cy="280" r="90" fill="url(#leafGradientDark)" />
             <circle cx="370" cy="280" r="90" fill="url(#leafGradientDark)" />
             <circle cx="250" cy="120" r="100" fill="url(#leafGradientDark)" />
             <circle cx="180" cy="380" r="80" fill="url(#leafGradientDark)" />
             <circle cx="320" cy="380" r="80" fill="url(#leafGradientDark)" />
             <circle cx="250" cy="250" r="110" fill="url(#leafGradientDark)" />
             
             {/* Front Layer (Lighter/Highlights) */}
             <circle cx="250" cy="200" r="100" fill="url(#leafGradientLight)" />
             <circle cx="150" cy="240" r="90" fill="url(#leafGradientLight)" />
             <circle cx="350" cy="240" r="90" fill="url(#leafGradientLight)" />
             <circle cx="250" cy="320" r="90" fill="url(#leafGradientLight)" />
             <circle cx="250" cy="90" r="70" fill="url(#leafGradientLight)" />
             <circle cx="80" cy="300" r="70" fill="url(#leafGradientLight)" />
             <circle cx="420" cy="300" r="70" fill="url(#leafGradientLight)" />
             <circle cx="180" cy="150" r="70" fill="url(#leafGradientLight)" />
             <circle cx="320" cy="150" r="70" fill="url(#leafGradientLight)" />
          </g>
          
          {/* Apples Rendering */}
           {apples.map((apple, index) => {
              // Map apple index to slot, cycle if overflow
              const slot = APPLE_SLOTS[index % APPLE_SLOTS.length];
              return (
                  <g key={apple.id} transform={`translate(${slot.x}, ${slot.y})`} className="apple-pop cursor-default">
                    {/* Shadow underneath */}
                    <ellipse cx="0" cy="32" rx="15" ry="5" fill="black" opacity="0.3" />
                    
                    {/* Stem */}
                    <path d="M0,-24 Q0,-36 10,-42" stroke="#3e2723" strokeWidth="4" fill="none" />
                    {/* Leaf */}
                    <path d="M10,-42 Q24,-42 30,-28 Q18,-20 10,-36" fill="#4caf50" stroke="#1b5e20" strokeWidth="1"/>
                    
                    {/* Apple Body - Increased Size (r=28) and added stroke for pop */}
                    <circle cx="0" cy="0" r="28" fill="url(#appleGradient)" stroke="#800000" strokeWidth="1.5" />
                    
                    {/* Shine */}
                    <path d="M-14,-10 Q-6,-20 10,-10" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" fill="none" />
                    <circle cx="-12" cy="-8" r="5" fill="white" opacity="0.6" />
                  </g>
              );
           })}
        </svg>
    </div>
  );
};

export default Tree;
