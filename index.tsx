import { createRoot } from 'react-dom/client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Tree from './components/Tree';
import Bubble from './components/Bubble';
import TeacherPanel from './components/TeacherPanel';
import { generateGameContent } from './services/geminiService';
import { playWinSound, playWrongSound } from './services/audioService';
import { GameItem, Apple, GameState, GameSettings } from './types';

const App = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.SETUP);
  const [items, setItems] = useState<GameItem[]>([]);
  const [apples, setApples] = useState<Apple[]>([]);
  const [loadingMsg, setLoadingMsg] = useState('');
  
  // Game Settings State
  const [targetScore, setTargetScore] = useState(10);
  const [timeLeft, setTimeLeft] = useState(90);
  
  // Refs for Game Loop & Physics
  const requestRef = useRef<number>(0);
  const itemsRef = useRef<GameItem[]>([]); // Mutable ref for physics loop
  const lastTimeRef = useRef<number>(0);
  const timerRef = useRef<number>(0);

  // Initialize Physics for Items
  const initPhysics = (rawItems: Omit<GameItem, 'x'|'y'|'vx'|'vy'|'radius'|'wobbleOffset'>[]) => {
      const containerWidth = window.innerWidth;
      const containerHeight = window.innerHeight;
      
      const radius = Math.min(60, Math.max(40, containerWidth / 15));

      return rawItems.map((item, i) => ({
          ...item,
          radius,
          // Start spread out at the bottom
          x: Math.random() * (containerWidth - radius * 2) + radius,
          y: containerHeight + Math.random() * 500, // Staggered start below screen
          vx: 0,
          vy: - (0.5 + Math.random() * 0.5), // Upward speed
          wobbleOffset: Math.random() * Math.PI * 2
      }));
  };

  const handleStartGame = async (settings: GameSettings) => {
    setGameState(GameState.LOADING);
    setLoadingMsg('正在生成词汇...');
    setTargetScore(settings.targetScore);
    setTimeLeft(settings.timeLimit);
    
    try {
      const rawItems = await generateGameContent(settings.words);
      const physicsItems = initPhysics(rawItems);
      itemsRef.current = physicsItems;
      setItems(physicsItems);
      setApples([]);
      setGameState(GameState.PLAYING);
      lastTimeRef.current = performance.now();
    } catch (e) {
      console.error(e);
      alert("生成游戏时出错，请重试。");
      setGameState(GameState.SETUP);
    }
  };

  // Timer Logic
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
        timerRef.current = window.setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    window.clearInterval(timerRef.current);
                    setGameState(GameState.TIMEOUT);
                    playWrongSound();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }
    return () => {
        window.clearInterval(timerRef.current);
    };
  }, [gameState]);

  // Win Logic
  useEffect(() => {
    if (gameState === GameState.PLAYING && apples.length >= targetScore) {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        // Small delay for sound and visual
        setTimeout(() => {
            playWinSound();
            setGameState(GameState.WON);
        }, 500);
    }
  }, [apples, gameState, targetScore]);

  // Physics Loop
  const updatePhysics = useCallback((time: number) => {
    if (gameState !== GameState.PLAYING) return;

    lastTimeRef.current = time;
    const currentItems = itemsRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;

    // 1. Update Positions
    for (let i = 0; i < currentItems.length; i++) {
        const item = currentItems[i];
        
        // Upward movement
        item.y += item.vy * (60 / 1000 * 16); // Normalise roughly to 60fps
        
        // Wobble
        item.x += Math.sin(time * 0.002 + item.wobbleOffset) * 0.5;

        // Boundary Checks (Walls)
        if (item.x < item.radius) item.x = item.radius;
        if (item.x > width - item.radius) item.x = width - item.radius;

        // Reset if goes too high (Recycle)
        if (item.y < -item.radius * 2) {
             item.y = height + item.radius + Math.random() * 100;
             item.x = Math.random() * (width - item.radius * 2) + item.radius;
        }
    }

    // 2. Collision Resolution
    for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < currentItems.length; i++) {
            for (let j = i + 1; j < currentItems.length; j++) {
                const p1 = currentItems[i];
                const p2 = currentItems[j];
                
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const distSq = dx*dx + dy*dy;
                const minDist = p1.radius + p2.radius + 10;

                if (distSq < minDist * minDist && distSq > 0) {
                    const dist = Math.sqrt(distSq);
                    const overlap = minDist - dist;
                    const nx = dx / dist;
                    const ny = dy / dist;

                    const moveX = nx * overlap * 0.5;
                    const moveY = ny * overlap * 0.5;

                    p1.x -= moveX;
                    p1.y -= moveY;
                    p2.x += moveX;
                    p2.y += moveY;
                }
            }
        }
    }

    // 3. Render
    setItems([...currentItems]);
    requestRef.current = requestAnimationFrame(updatePhysics);
  }, [gameState]);

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
        requestRef.current = requestAnimationFrame(updatePhysics);
    }
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, updatePhysics]);


  const handleBubblePop = (poppedItem: GameItem) => {
    // 1. Remove from physics array
    itemsRef.current = itemsRef.current.filter(i => i.id !== poppedItem.id);
    
    // 2. Trigger React update
    setItems(prev => prev.filter(i => i.id !== poppedItem.id));

    if (poppedItem.isCorrect) {
      setApples(prevApples => {
          const newApple: Apple = {
            id: `apple-${Date.now()}-${Math.random()}`,
            x: 0, 
            y: 0 
          };
          return [...prevApples, newApple];
      });
    } else {
       // Wrong answer logic (sound handled by Bubble component)
    }
  };

  const restart = () => {
    setGameState(GameState.SETUP);
    setItems([]);
    setApples([]);
    itemsRef.current = [];
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-green-100 font-sans select-none touch-none">
      
      {/* Background Decor */}
      <div className="absolute bottom-0 w-full h-1/3 bg-gradient-to-t from-green-300 to-transparent opacity-50"></div>
      <div className="absolute bottom-0 w-full h-24 bg-[#4caf50] rounded-t-[50%] scale-150 translate-y-10 blur-sm"></div>

      {/* Game Layer: Tree */}
      <div className="absolute inset-0 z-0 flex items-end justify-center pb-0 transition-all duration-1000">
        <Tree apples={apples} />
      </div>

      {/* Game Layer: Bubbles */}
      {gameState === GameState.PLAYING && (
        <div className="absolute inset-0 z-10 pointer-events-none">
            {items.map(item => (
                <div 
                    key={item.id} 
                    className="pointer-events-auto absolute"
                    style={{
                        transform: `translate(${item.x - item.radius}px, ${item.y - item.radius}px)`,
                    }}
                >
                    <Bubble item={item} onPop={handleBubblePop} />
                </div>
            ))}
        </div>
      )}

      {/* UI Layer */}
      <div className="relative z-20 w-full h-full pointer-events-none">
        
        {/* HUD */}
        {(gameState === GameState.PLAYING || gameState === GameState.WON || gameState === GameState.TIMEOUT) && (
            <div className="absolute top-4 w-full px-4 md:px-8 flex justify-between items-start pointer-events-auto">
                <div className="bg-white/80 backdrop-blur-md rounded-2xl px-6 py-3 shadow-lg flex items-center gap-3 border-2 border-green-200">
                    <div className="text-3xl filter drop-shadow-sm">🍎</div>
                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">已收集</span>
                        <span className="text-2xl font-black text-green-700 font-cartoon leading-none">
                            {apples.length} / {targetScore}
                        </span>
                    </div>
                </div>

                <div className={`bg-white/80 backdrop-blur-md rounded-2xl px-6 py-3 shadow-lg flex items-center gap-3 border-2 transition-colors duration-300
                              ${timeLeft <= 10 ? 'border-red-400 bg-red-50' : 'border-sky-200'}`}>
                    <div className="text-3xl filter drop-shadow-sm">⏰</div>
                    <div className="flex flex-col text-right">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">剩余时间</span>
                        <span className={`text-2xl font-black font-mono leading-none ${timeLeft <= 10 ? 'text-red-600 animate-pulse' : 'text-sky-700'}`}>
                            {formatTime(timeLeft)}
                        </span>
                    </div>
                </div>
            </div>
        )}

        {/* Screens */}
        {gameState === GameState.SETUP && (
             <div className="absolute inset-0 flex items-center justify-center pointer-events-auto bg-black/20 backdrop-blur-sm p-4">
                <TeacherPanel onStart={handleStartGame} isLoading={false} />
             </div>
        )}

        {gameState === GameState.LOADING && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 backdrop-blur-lg z-50 pointer-events-auto">
                <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-8 border-sky-100 rounded-full"></div>
                    <div className="absolute inset-0 border-8 border-sky-500 rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-4xl">🌱</div>
                </div>
                <p className="text-2xl font-bold text-sky-700 font-cartoon animate-pulse">{loadingMsg}</p>
            </div>
        )}

        {gameState === GameState.WON && (
            <div className="absolute inset-0 flex items-center justify-center bg-green-900/40 z-50 pointer-events-auto backdrop-blur-md p-4">
                <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-2xl text-center max-w-md w-full border-4 border-green-200 animate-[popIn_0.5s_ease-out]">
                    <div className="text-8xl mb-6 animate-bounce">🌳</div>
                    <h2 className="text-5xl font-bold text-green-600 mb-4 font-cartoon">挑战成功！</h2>
                    <p className="text-xl text-gray-600 mb-8 font-medium">
                        太棒了！你种出了一棵挂满 {apples.length} 个苹果的树！
                    </p>
                    <button 
                        onClick={restart}
                        className="w-full bg-green-500 hover:bg-green-600 text-white text-xl font-bold py-4 rounded-xl shadow-lg shadow-green-200 transform transition-all hover:scale-105 active:scale-95"
                    >
                        再玩一次 🔄
                    </button>
                </div>
            </div>
        )}

        {gameState === GameState.TIMEOUT && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/40 z-50 pointer-events-auto backdrop-blur-md p-4">
                <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-2xl text-center max-w-md w-full border-4 border-gray-200 animate-[popIn_0.5s_ease-out]">
                    <div className="text-8xl mb-6 grayscale opacity-80">🍂</div>
                    <h2 className="text-5xl font-bold text-gray-600 mb-4 font-cartoon">时间到！</h2>
                    <p className="text-xl text-gray-600 mb-8 font-medium">
                        你收集了 {apples.length} 个苹果。<br/> 继续加油！
                    </p>
                    <button 
                        onClick={restart}
                        className="w-full bg-sky-500 hover:bg-sky-600 text-white text-xl font-bold py-4 rounded-xl shadow-lg shadow-sky-200 transform transition-all hover:scale-105 active:scale-95"
                    >
                        再试一次 🔄
                    </button>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);