import React, { useEffect, useRef, useState } from 'react';
import { GeneratedRecipe } from '../lib/gemini';
import { ChevronLeft, ChevronRight, Clock, Pause, Play, RotateCcw, X, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  recipe: GeneratedRecipe;
  onClose: () => void;
}

/** Play a short pleasant ascending chime using the Web Audio API. */
function playMelody(ctx: AudioContext) {
  const now = ctx.currentTime;
  const notes = [
    { freq: 523.25, start: 0, dur: 0.35 }, // C5
    { freq: 659.25, start: 0.15, dur: 0.35 }, // E5
    { freq: 783.99, start: 0.3, dur: 0.4 }, // G5
    { freq: 1046.5, start: 0.5, dur: 0.7 }, // C6
  ];
  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = note.freq;
    gain.gain.setValueAtTime(0.0001, now + note.start);
    gain.gain.exponentialRampToValueAtTime(0.45, now + note.start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + note.start);
    osc.stop(now + note.start + note.dur + 0.05);
  }
}

/** Get the duration in minutes for a given instruction step, falling back to
 *  a distribution of the total prep time when per-step data is missing. */
function getStepDuration(recipe: GeneratedRecipe, index: number): number {
  if (recipe.stepMinutes && recipe.stepMinutes[index] && recipe.stepMinutes[index] > 0) {
    return recipe.stepMinutes[index];
  }
  const total = recipe.prepTimeMinutes || 15;
  const stepCount = recipe.instructions.length;
  if (stepCount === 0) return total;
  // Triangular weighting: later steps (cooking/baking) get more time.
  const weights = Array.from({ length: stepCount }, (_, i) => i + 1);
  const weightSum = weights.reduce((a, b) => a + b, 0);
  return Math.max(1, Math.round((total * weights[index]) / weightSum));
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function CookingMode({ recipe, onClose }: Props) {
  const stepCount = recipe.instructions.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(() => getStepDuration(recipe, 0) * 60);
  const [isRunning, setIsRunning] = useState(true);

  const currentStep = recipe.instructions[currentIndex];
  const duration = getStepDuration(recipe, currentIndex);
  const isDone = secondsLeft === 0;
  const isLastStep = currentIndex === stepCount - 1;

  const audioCtxRef = useRef<AudioContext | null>(null);
  const wasDoneRef = useRef(false);

  // Create the AudioContext while still within the "Start Cooking" user
  // gesture so playback is allowed when a step timer later completes.
  useEffect(() => {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (Ctx) {
      audioCtxRef.current = new Ctx();
    }
    return () => {
      audioCtxRef.current?.close().catch(() => undefined);
      audioCtxRef.current = null;
    };
  }, []);

  // Play the melodic signal when a step timer hits zero.
  useEffect(() => {
    if (isDone && !wasDoneRef.current) {
      const ctx = audioCtxRef.current;
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume().catch(() => undefined);
        playMelody(ctx);
      }
    }
    wasDoneRef.current = isDone;
  }, [isDone]);

  useEffect(() => {
    setSecondsLeft(getStepDuration(recipe, currentIndex) * 60);
    setIsRunning(true);
  }, [recipe, currentIndex]);

  useEffect(() => {
    if (!isRunning || isDone) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, isDone]);

  const goToStep = (index: number) => {
    setCurrentIndex(Math.max(0, Math.min(stepCount - 1, index)));
  };

  const resetStep = () => {
    setSecondsLeft(duration * 60);
    setIsRunning(true);
  };

  const nextStep = () => {
    if (isLastStep) {
      onClose();
    } else {
      goToStep(currentIndex + 1);
    }
  };

  const timerProgress = duration > 0 ? ((duration * 60 - secondsLeft) / (duration * 60)) * 100 : 0;

  if (stepCount === 0) {
    return (
      <div className="absolute inset-0 z-50 bg-stone-900 text-white flex flex-col items-center justify-center p-8">
        <p className="text-stone-400">This recipe has no steps to follow.</p>
        <button onClick={onClose} className="mt-6 px-6 py-3 bg-white text-stone-900 rounded-2xl font-bold">
          Back to recipe
        </button>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-50 bg-stone-900 text-white flex flex-col">
      {/* Header */}
      <div className="px-6 pt-12 pb-4 flex items-center justify-between">
        <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition" aria-label="Exit cooking mode">
          <X size={22} />
        </button>
        <div className="flex-1 mx-4 min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-400 mb-0.5">Cooking Mode</p>
          <h2 className="font-bold text-white truncate">{recipe.title}</h2>
        </div>
        <div className="px-3 py-1.5 bg-white/10 rounded-full text-sm font-bold whitespace-nowrap">
          {currentIndex + 1} / {stepCount}
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-6 mb-6">
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            animate={{ width: `${timerProgress}%` }}
            transition={{ ease: 'linear', duration: 0.5 }}
            className="h-full bg-orange-500 rounded-full"
          />
        </div>
      </div>

      {/* Timer */}
      <div className="flex flex-col items-center px-6">
        <div className="w-40 h-40 rounded-full border-8 border-white/10 flex items-center justify-center relative mb-6">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(#f97316 ${timerProgress * 3.6}deg, transparent 0deg)`,
              opacity: 0.25,
            }}
          />
          <div className="text-center">
            <motion.div
              key={currentIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-5xl font-extrabold tabular-nums"
            >
              {formatTime(secondsLeft)}
            </motion.div>
            <div className="text-xs font-semibold text-stone-400 uppercase tracking-widest mt-1 flex items-center justify-center">
              <Clock size={12} className="mr-1" />
              remaining
            </div>
          </div>
        </div>

        {isDone && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center px-4 py-2 bg-green-500/20 text-green-300 rounded-full font-bold text-sm mb-4"
          >
            <CheckCircle2 size={18} className="mr-2" />
            Step complete — move on!
          </motion.div>
        )}
      </div>

      {/* Step text */}
      <div className="flex-1 overflow-y-auto px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-3">
              Step {currentIndex + 1} · {duration} min
            </p>
            <p className="text-xl leading-relaxed text-stone-100 font-medium">{currentStep}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="px-6 pb-10 pt-4 flex items-center justify-between gap-3">
        <button
          onClick={() => goToStep(currentIndex - 1)}
          disabled={currentIndex === 0}
          className="flex-1 py-4 rounded-2xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center justify-center"
          aria-label="Previous step"
        >
          <ChevronLeft size={22} />
        </button>

        <button
          onClick={() => setIsRunning((r) => !r)}
          className="w-16 h-16 rounded-full bg-orange-500 hover:bg-orange-400 active:scale-95 transition flex items-center justify-center shadow-lg shadow-orange-500/30"
          aria-label={isRunning ? 'Pause timer' : 'Resume timer'}
        >
          {isRunning ? <Pause size={26} /> : <Play size={26} className="ml-0.5" />}
        </button>

        <button
          onClick={resetStep}
          className="flex-1 py-4 rounded-2xl bg-white/10 hover:bg-white/20 transition flex items-center justify-center"
          aria-label="Reset step timer"
        >
          <RotateCcw size={20} />
        </button>

        <button
          onClick={nextStep}
          className="flex-[1.4] py-4 rounded-2xl bg-white text-stone-900 hover:bg-stone-200 active:scale-95 transition font-bold flex items-center justify-center"
        >
          {isLastStep ? 'Finish' : 'Next'}
          <ChevronRight size={20} className="ml-1" />
        </button>
      </div>
    </div>
  );
}
