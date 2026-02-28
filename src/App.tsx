import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dumbbell, 
  Calendar, 
  ChevronRight, 
  ChevronLeft, 
  Trophy, 
  Settings,
  Loader2,
  Timer as TimerIcon,
  RefreshCw
} from 'lucide-react';
import { generateRoutine, DayRoutine } from './services/geminiService';
import { ExerciseCard } from './components/ExerciseCard';
import { Timer } from './components/Timer';
import { cn } from './lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

type Level = 'beginner' | 'intermediate' | 'advanced';

export default function App() {
  const [level, setLevel] = useState<Level>('beginner');
  const [routine, setRoutine] = useState<DayRoutine[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [showTimer, setShowTimer] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    const init = async () => {
      try {
        const profileRes = await fetch('/api/profile');
        const profile = await profileRes.json();
        if (profile?.level) setLevel(profile.level as Level);

        const progressRes = await fetch(`/api/progress/${today}`);
        const progress = await progressRes.json();
        setCompletedExercises(progress.filter((p: any) => p.completed).map((p: any) => p.exercise_id));

        // Load routine from localStorage if exists
        const savedRoutine = localStorage.getItem(`routine_${profile?.level || 'beginner'}`);
        if (savedRoutine) {
          setRoutine(JSON.parse(savedRoutine));
        }
      } catch (e) {
        console.error("Init error:", e);
      } finally {
        setIsInitialized(true);
      }
    };
    init();
  }, [today]);

  const handleGenerateRoutine = async (selectedLevel: Level) => {
    setLoading(true);
    try {
      const newRoutine = await generateRoutine(selectedLevel);
      setRoutine(newRoutine);
      localStorage.setItem(`routine_${selectedLevel}`, JSON.stringify(newRoutine));
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level: selectedLevel, theme: 'dark' })
      });
    } catch (e) {
      console.error("Generation error:", e);
    } finally {
      setLoading(false);
    }
  };

  const toggleExercise = async (exerciseId: string) => {
    const isNowCompleted = !completedExercises.includes(exerciseId);
    
    if (isNowCompleted) {
      setCompletedExercises([...completedExercises, exerciseId]);
      setShowTimer(true);
    } else {
      setCompletedExercises(completedExercises.filter(id => id !== exerciseId));
    }

    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: today,
          exercise_id: exerciseId,
          completed: isNowCompleted
        })
      });
    } catch (e) {
      console.error("Save progress error:", e);
    }
  };

  const currentDayRoutine = routine.find(r => r.day === selectedDay + 1);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-dark">
        <Loader2 className="animate-spin text-emerald-500" size={48} />
      </div>
    );
  }

  if (routine.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-brand-dark text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md"
        >
          <div className="w-20 h-20 bg-emerald-500/20 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <Dumbbell className="text-emerald-500" size={40} />
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-tight">Bienvenido a FitFlow</h1>
          <p className="text-zinc-400 mb-12 leading-relaxed">
            Tu entrenador personal impulsado por IA. Selecciona tu nivel para comenzar tu transformación.
          </p>

          <div className="grid gap-4">
            {(['beginner', 'intermediate', 'advanced'] as Level[]).map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLevel(l);
                  handleGenerateRoutine(l);
                }}
                disabled={loading}
                className={cn(
                  "group relative overflow-hidden p-6 rounded-2xl border transition-all text-left",
                  level === l 
                    ? "bg-emerald-500 border-emerald-400 text-white" 
                    : "bg-zinc-900 border-white/10 text-zinc-300 hover:border-white/20"
                )}
              >
                <div className="relative z-10">
                  <h3 className="text-lg font-bold capitalize mb-1">{l === 'beginner' ? 'Principiante' : l === 'intermediate' ? 'Intermedio' : 'Avanzado'}</h3>
                  <p className={cn("text-sm", level === l ? "text-emerald-100" : "text-zinc-500")}>
                    {l === 'beginner' ? 'Ideal para empezar desde cero.' : l === 'intermediate' ? 'Para quienes ya tienen experiencia.' : 'Entrenamiento de alta intensidad.'}
                  </p>
                </div>
                {loading && level === l && (
                  <div className="absolute inset-0 bg-emerald-600/50 flex items-center justify-center">
                    <Loader2 className="animate-spin" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-brand-dark/80 backdrop-blur-xl border-b border-white/5 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
              <Dumbbell className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">FitFlow</h1>
              <p className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold">
                Nivel {level === 'beginner' ? 'Principiante' : level === 'intermediate' ? 'Intermedio' : 'Avanzado'}
              </p>
            </div>
          </div>
          <button 
            onClick={() => handleGenerateRoutine(level)}
            disabled={loading}
            className="p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <RefreshCw size={20} />}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {/* Day Selector */}
        <div className="flex gap-3 overflow-x-auto pb-6 no-scrollbar mb-4">
          {routine.map((day, idx) => (
            <button
              key={day.day}
              onClick={() => setSelectedDay(idx)}
              className={cn(
                "flex-shrink-0 px-6 py-4 rounded-2xl border transition-all text-left min-w-[140px]",
                selectedDay === idx
                  ? "bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20"
                  : "bg-zinc-900 border-white/10 text-zinc-400 hover:border-white/20"
              )}
            >
              <p className={cn("text-[10px] uppercase font-bold mb-1", selectedDay === idx ? "text-emerald-100" : "text-zinc-500")}>
                Día {day.day}
              </p>
              <p className="font-bold whitespace-nowrap">{day.title}</p>
            </button>
          ))}
        </div>

        {/* Current Day Info */}
        {currentDayRoutine && (
          <motion.div
            key={selectedDay}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold mb-1">{currentDayRoutine.title}</h2>
                <p className="text-zinc-400">{currentDayRoutine.focus}</p>
              </div>
              <div className="bg-zinc-900 p-4 rounded-2xl border border-white/5 text-center min-w-[100px]">
                <p className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Progreso</p>
                <p className="text-2xl font-mono font-bold text-emerald-400">
                  {completedExercises.filter(id => currentDayRoutine.exercises.some(e => e.id === id)).length}/{currentDayRoutine.exercises.length}
                </p>
              </div>
            </div>

            <div className="workout-grid">
              {currentDayRoutine.exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  isCompleted={completedExercises.includes(exercise.id)}
                  onToggleComplete={() => toggleExercise(exercise.id)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </main>

      {/* Floating Timer */}
      <AnimatePresence>
        {showTimer && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40"
          >
            <div className="glass p-4 rounded-3xl shadow-2xl flex items-center gap-4">
              <div className="flex items-center gap-2 text-zinc-400">
                <TimerIcon size={20} />
                <span className="text-sm font-medium">Descanso</span>
              </div>
              <Timer onComplete={() => setShowTimer(false)} />
              <button 
                onClick={() => setShowTimer(false)}
                className="text-zinc-500 hover:text-white"
              >
                Cerrar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-brand-dark/80 backdrop-blur-xl border-t border-white/5 px-6 py-4 z-30">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <button className="flex flex-col items-center gap-1 text-emerald-500">
            <Calendar size={24} />
            <span className="text-[10px] font-bold uppercase">Rutina</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-zinc-500 hover:text-white transition-colors">
            <Trophy size={24} />
            <span className="text-[10px] font-bold uppercase">Logros</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-zinc-500 hover:text-white transition-colors">
            <Settings size={24} />
            <span className="text-[10px] font-bold uppercase">Ajustes</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
