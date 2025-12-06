import React, { useState, useEffect } from 'react';
import { GameSettings } from '../types';

interface TeacherPanelProps {
  onStart: (settings: GameSettings) => void;
  isLoading: boolean;
}

const TeacherPanel: React.FC<TeacherPanelProps> = ({ onStart, isLoading }) => {
  const [text, setText] = useState('');
  const [timeLimit, setTimeLimit] = useState(90);
  const [targetScore, setTargetScore] = useState(10);

  useEffect(() => {
    const savedWords = localStorage.getItem('wordTree_words');
    const savedTime = localStorage.getItem('wordTree_time');
    const savedScore = localStorage.getItem('wordTree_score');

    if (savedWords) setText(savedWords);
    else setText('苹果, 香蕉, 朋友, 快乐, 学校, 老师, 熊猫, 太阳, 月亮, 星星');

    if (savedTime) setTimeLimit(parseInt(savedTime, 10));
    if (savedScore) setTargetScore(parseInt(savedScore, 10));
  }, []);

  const handleStart = () => {
    const words = text
      .split(/[,，\n]/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (words.length === 0) {
      alert("请至少输入一个词语。");
      return;
    }
    
    localStorage.setItem('wordTree_words', text);
    localStorage.setItem('wordTree_time', timeLimit.toString());
    localStorage.setItem('wordTree_score', targetScore.toString());

    onStart({
      words,
      timeLimit,
      targetScore
    });
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl p-6 md:p-8 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] max-w-2xl w-full border border-white/60 flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-green-600 font-cartoon drop-shadow-sm">
            字词积累树
        </h1>
        <p className="text-gray-500 font-medium mt-2">积累词汇，收获苹果！ 🍎</p>
      </div>
      
      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-sky-50 p-4 rounded-2xl border border-sky-100">
            <label className="block text-xs font-bold text-sky-700 mb-2 uppercase tracking-wide">
                ⏳ 时间限制 (秒)
            </label>
            <input 
                type="number" 
                min="30" 
                max="300"
                value={timeLimit}
                onChange={(e) => setTimeLimit(Number(e.target.value))}
                className="w-full p-3 bg-white rounded-xl border-2 border-sky-200 text-center font-bold text-2xl text-sky-700 focus:outline-none focus:border-sky-400 transition-colors"
            />
        </div>
        <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
            <label className="block text-xs font-bold text-green-700 mb-2 uppercase tracking-wide">
                🍎 目标苹果数
            </label>
            <input 
                type="number" 
                min="1" 
                max="50"
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                className="w-full p-3 bg-white rounded-xl border-2 border-green-200 text-center font-bold text-2xl text-green-700 focus:outline-none focus:border-green-400 transition-colors"
            />
        </div>
      </div>

      <div className="relative flex-1">
        <label className="block text-sm font-bold text-gray-600 mb-2 uppercase tracking-wide">
            词汇列表
        </label>
        <div className="relative group">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full h-40 p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-sky-400 focus:bg-white transition-all resize-none text-lg text-gray-700 placeholder-gray-400 shadow-inner"
                placeholder="在此输入词语..."
                disabled={isLoading}
            />
            <div className="absolute bottom-4 right-4 text-xs font-bold text-gray-400 bg-white/80 px-2 py-1 rounded-lg border border-gray-100 shadow-sm">
                {text.length > 0 ? text.split(/[,，\n]/).filter(s => s.trim()).length : 0} 个词
            </div>
        </div>
        <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 mt-2">
            <p className="text-xs text-yellow-700 font-medium">
                💡 <strong>提示:</strong> 系统已内置常见词库。
                <br/>
                如果你想使用生僻词，请使用格式：<strong>汉字 拼音</strong>
                <br/>
                例如：<code>饕餮 tāo tiè</code>
            </p>
        </div>
      </div>

      <button
        onClick={handleStart}
        disabled={isLoading}
        className="relative overflow-hidden group w-full bg-gradient-to-r from-sky-500 to-green-500 hover:from-sky-600 hover:to-green-600 text-white text-xl font-bold py-5 rounded-2xl shadow-lg shadow-sky-200 transform transition-all hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 skew-x-12 origin-left"></div>
        <div className="flex items-center justify-center gap-3 relative z-10">
            {isLoading ? (
                <>
                    <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>正在准备游戏...</span>
                </>
            ) : (
                <>
                    <span>开始游戏</span>
                    <span className="text-2xl">🎮</span>
                </>
            )}
        </div>
      </button>
    </div>
  );
};

export default TeacherPanel;