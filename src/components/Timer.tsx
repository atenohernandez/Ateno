import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { cn } from '../lib/utils';

interface TimerProps {
  initialSeconds?: number;
  onComplete?: () => void;
}

export const Timer: React.FC<TimerProps> = ({ initialSeconds = 60, onComplete }) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((seconds) => seconds - 1);
      }, 1000);
    } else if (seconds === 0) {
      setIsActive(false);
      onComplete?.();
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds, onComplete]);

  const toggle = () => setIsActive(!isActive);
  const reset = () => {
    setSeconds(initialSeconds);
    setIsActive(false);
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-4 bg-zinc-800/50 p-3 rounded-xl border border-white/5">
      <div className="text-2xl font-mono font-bold text-emerald-400 min-w-[60px]">
        {formatTime(seconds)}
      </div>
      <div className="flex gap-2">
        <button
          onClick={toggle}
          className={cn(
            "p-2 rounded-full transition-colors",
            isActive ? "bg-amber-500/20 text-amber-500" : "bg-emerald-500/20 text-emerald-500"
          )}
        >
          {isActive ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button
          onClick={reset}
          className="p-2 rounded-full bg-zinc-700 text-zinc-300 hover:bg-zinc-600 transition-colors"
        >
          <RotateCcw size={20} />
        </button>
      </div>
    </div>
  );
};
