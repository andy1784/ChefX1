import React from 'react';
import { ChefHat, Settings, Sparkles, Heart } from 'lucide-react';
import { GeneratedRecipe } from '../lib/gemini';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  preferences: string[];
  savedRecipes: GeneratedRecipe[];
  onEditPreferences: () => void;
  onSelectRecipe: (recipe: GeneratedRecipe) => void;
  onGoPremium: () => void;
}

export function ProfileScreen({ preferences, savedRecipes, onEditPreferences, onSelectRecipe, onGoPremium }: Props) {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col pt-12 pb-24">
      {/* Header */}
      <div className="px-6 pb-6 border-b border-stone-200 bg-white shadow-sm sticky top-0 z-10 flex justify-between items-center pr-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Your Profile</h1>
          <p className="text-stone-500 text-sm">Chef Master</p>
        </div>
        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-500 font-bold text-xl">
          CM
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 h-full space-y-8">
        
        {/* Premium Banner */}
        <div 
          onClick={onGoPremium}
          className="bg-gradient-to-r from-stone-900 to-stone-800 rounded-3xl p-6 text-white cursor-pointer relative overflow-hidden shadow-lg active:scale-[0.98] transition-transform"
        >
          <div className="relative z-10">
            <div className="flex items-center space-x-2 text-yellow-500 mb-2">
              <Sparkles size={20} />
              <span className="font-bold uppercase tracking-widest text-xs">ChefX Premium</span>
            </div>
            <h3 className="text-xl font-bold mb-1">Unlock All Features</h3>
            <p className="text-stone-400 text-sm">Unlimited scans and dietary filters.</p>
          </div>
          <div className="absolute -bottom-8 -right-8 text-white/5 opacity-50 transform rotate-12">
            <ChefHat size={120} />
          </div>
        </div>

        {/* Cuisines */}
        <div>
          <div className="flex justify-between items-end mb-4">
            <h2 className="text-xl font-bold text-stone-900">Favorite Cuisines</h2>
            <button onClick={onEditPreferences} className="text-orange-600 text-sm font-semibold hover:underline">Edit</button>
          </div>
          {preferences.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-stone-100 flex flex-col items-center justify-center text-center">
              <p className="text-stone-500 text-sm mb-3">You haven't selected any favorite cuisines yet.</p>
              <button 
                onClick={onEditPreferences}
                className="px-4 py-2 bg-orange-50 text-orange-600 font-bold rounded-xl text-sm"
              >
                Add Preferences
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {preferences.map((cuisine) => (
                <div key={cuisine} className="px-4 py-2 bg-white border border-stone-200 rounded-xl font-semibold text-stone-700 capitalize flex items-center shadow-sm">
                  {cuisine}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Recipes */}
        <div>
          <h2 className="text-xl font-bold text-stone-900 mb-4 flex items-center">
            <Heart className="mr-2 text-red-500 fill-red-500" size={20} />
            Saved Recipes
          </h2>
          
          {savedRecipes.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-stone-100 flex flex-col items-center justify-center text-center shadow-sm">
              <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-4">
                <Heart className="text-stone-300" size={32} />
              </div>
              <h3 className="text-stone-900 font-bold mb-1">No saved recipes yet</h3>
              <p className="text-stone-500 text-sm">Save recipes you like, and they will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <AnimatePresence>
                {savedRecipes.map((recipe, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={recipe.title}
                    onClick={() => onSelectRecipe(recipe)}
                    className="bg-white rounded-2xl border border-stone-100 overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition active:scale-95"
                  >
                    <div className="h-28 bg-orange-100 rounded-t-2xl flex items-center justify-center">
                      <ChefHat size={32} className="text-orange-200" />
                    </div>
                    <div className="p-3">
                      <h4 className="font-bold text-stone-900 text-sm line-clamp-2 leading-tight">{recipe.title}</h4>
                      <p className="text-stone-500 text-xs mt-1 capitalize">{recipe.cuisine}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
        
        {/* Settings Button */}
        <div className="pt-4">
          <button className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-stone-100 text-stone-800 font-semibold active:bg-stone-50 transition">
            <div className="flex items-center">
              <Settings className="mr-3 text-stone-400" size={20} />
              App Settings
            </div>
          </button>
        </div>

      </div>
    </div>
  );
}
