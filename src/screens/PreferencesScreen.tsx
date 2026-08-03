import React, { useState } from 'react';
import { ArrowRight, Globe } from 'lucide-react';
import { motion } from 'motion/react';

const CUISINES = [
  { id: 'italian', name: 'Italian', emoji: '🍝' },
  { id: 'mexican', name: 'Mexican', emoji: '🌮' },
  { id: 'indian', name: 'Indian', emoji: '🍛' },
  { id: 'chinese', name: 'Chinese', emoji: '🥡' },
  { id: 'thai', name: 'Thai', emoji: '🍜' },
  { id: 'french', name: 'French', emoji: '🥐' },
  { id: 'japanese', name: 'Japanese', emoji: '🍣' },
  { id: 'mediterranean', name: 'Mediterranean', emoji: '🥙' },
  { id: 'american', name: 'American', emoji: '🍔' },
];

interface Props {
  initialPreferences?: string[];
  onComplete: (preferences: string[]) => void;
}

export function PreferencesScreen({ initialPreferences = [], onComplete }: Props) {
  const [selected, setSelected] = useState<string[]>(initialPreferences);

  const toggleCuisine = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(item => item !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 px-6 py-12 flex flex-col">
      <div className="mb-8">
        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-6">
          <Globe className="text-orange-500" size={24} />
        </div>
        <h1 className="text-3xl font-bold text-stone-900 mb-2">Favorite Cuisines</h1>
        <p className="text-stone-500">Select what you love to help us personalize your recipes.</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-4 pb-24">
          {CUISINES.map((cuisine) => {
            const isSelected = selected.includes(cuisine.id);
            return (
              <motion.button
                whileTap={{ scale: 0.95 }}
                key={cuisine.id}
                onClick={() => toggleCuisine(cuisine.id)}
                className={`flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition-all ${
                  isSelected 
                    ? 'border-orange-500 bg-orange-50 shadow-md shadow-orange-100' 
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <span className="text-4xl mb-3">{cuisine.emoji}</span>
                <span className={`font-semibold ${isSelected ? 'text-orange-700' : 'text-stone-700'}`}>
                  {cuisine.name}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 mx-auto max-w-md p-6 bg-gradient-to-t from-stone-50 via-stone-50 to-transparent pb-8 pt-12">
        <button 
          onClick={() => onComplete(selected)}
          className="w-full py-4 bg-stone-900 text-white rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center space-x-2 active:scale-95 transition-transform"
        >
          <span>{selected.length > 0 ? `Continue (${selected.length})` : 'Skip for now'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}
