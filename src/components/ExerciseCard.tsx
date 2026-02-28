import React from 'react';
import { CheckCircle2, Circle, Info } from 'lucide-react';
import { Exercise } from '../services/geminiService';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface ExerciseCardProps {
  exercise: Exercise;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  isCompleted,
  onToggleComplete,
}) => {
  const [showInfo, setShowInfo] = React.useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative overflow-hidden rounded-2xl border transition-all duration-300",
        isCompleted 
          ? "bg-emerald-500/10 border-emerald-500/30" 
          : "bg-zinc-900 border-white/10 hover:border-white/20"
      )}
    >
      <div className="aspect-video w-full overflow-hidden bg-zinc-800">
        <img
          src={exercise.imageUrl}
          alt={exercise.name}
          className="h-full w-full object-cover opacity-80 transition-transform duration-500 hover:scale-105"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <h3 className={cn(
            "text-lg font-bold leading-tight",
            isCompleted ? "text-emerald-400" : "text-white"
          )}>
            {exercise.name}
          </h3>
          <button
            onClick={onToggleComplete}
            className={cn(
              "p-2 rounded-full transition-all",
              isCompleted ? "text-emerald-500" : "text-zinc-500 hover:text-white"
            )}
          >
            {isCompleted ? <CheckCircle2 size={24} /> : <Circle size={24} />}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {exercise.muscles.map((muscle) => (
            <span
              key={muscle}
              className="text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md bg-zinc-800 text-zinc-400 border border-white/5"
            >
              {muscle}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-zinc-800/50 p-3 rounded-xl border border-white/5">
            <p className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Series</p>
            <p className="text-xl font-mono text-white">{exercise.sets}</p>
          </div>
          <div className="bg-zinc-800/50 p-3 rounded-xl border border-white/5">
            <p className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Reps</p>
            <p className="text-xl font-mono text-white">{exercise.reps}</p>
          </div>
        </div>

        <button
          onClick={() => setShowInfo(!showInfo)}
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          <Info size={16} />
          {showInfo ? "Ocultar técnica" : "Ver técnica"}
        </button>

        {showInfo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="mt-4 pt-4 border-t border-white/5"
          >
            <p className="text-sm text-zinc-400 leading-relaxed">
              {exercise.description}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
