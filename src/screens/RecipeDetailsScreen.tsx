import React, { useEffect, useState } from 'react';
import { GeneratedRecipe } from '../lib/gemini';
import { ChevronLeft, Clock, Flame, Utensils, Wheat, Dumbbell, Heart, CheckCircle2, Circle, Minus, Plus, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { CookingMode } from '../components/CookingMode';

interface Props {
  recipe: GeneratedRecipe;
  onBack: () => void;
  onSave: () => void;
  isSaved: boolean;
}

export function RecipeDetailsScreen({ recipe, onBack, onSave, isSaved }: Props) {
  const [activeTab, setActiveTab] = useState<'ingredients' | 'instructions' | 'nutrition'>('ingredients');
  const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(new Set());
  const [servings, setServings] = useState(recipe.servings || 2);
  const [isCooking, setIsCooking] = useState(false);

  useEffect(() => {
    setServings(recipe.servings || 2);
    setCheckedIngredients(new Set());
  }, [recipe]);

  const caloriesPerServing = recipe.nutritionalInfo.calories;
  const totalCalories = Math.round(caloriesPerServing * servings);

  const toggleIngredient = (index: number) => {
    const newSet = new Set(checkedIngredients);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setCheckedIngredients(newSet);
  };

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* Header & Hero Image */}
      <div className="h-72 bg-gradient-to-br from-orange-400 to-red-500 relative flex flex-col justify-between">
        <div className="p-6 pt-12 flex items-center justify-between z-10">
          <button onClick={onBack} className="p-3 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 transition">
            <ChevronLeft size={24} />
          </button>
          <button 
            onClick={onSave}
            className={`p-3 backdrop-blur-md rounded-full transition ${isSaved ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30'}`}
          >
            <Heart size={24} className={isSaved ? "fill-white" : ""} />
          </button>
        </div>
        
        <div className="p-6 bg-gradient-to-t from-black/80 to-transparent">
          <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md text-white rounded-full text-xs font-bold uppercase tracking-widest mb-3">
            {recipe.cuisine}
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 leading-tight">{recipe.title}</h1>
        </div>
      </div>

      {/* Calorie Counter */}
      <div className="mx-6 mt-6 bg-orange-50 rounded-3xl p-5 border border-orange-100 relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-orange-100 rounded-full opacity-60"></div>
        <div className="relative flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="text-orange-500 text-xs font-bold uppercase tracking-widest mb-1 flex items-center">
              <Flame size={14} className="mr-1" />
              Calorie Counter
            </p>
            <div className="flex items-baseline">
              <span className="text-4xl font-extrabold text-stone-900">{totalCalories}</span>
              <span className="ml-1.5 text-stone-500 font-semibold">kcal total</span>
            </div>
            <p className="text-stone-500 text-sm mt-1">{caloriesPerServing} kcal per serving</p>
          </div>
          <div className="flex items-center bg-white rounded-2xl shadow-sm border border-orange-100 p-1.5">
            <button
              onClick={() => setServings(Math.max(1, servings - 1))}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-500 hover:bg-orange-100 active:scale-95 transition"
              aria-label="Decrease servings"
            >
              <Minus size={18} />
            </button>
            <div className="w-12 text-center">
              <span className="block text-lg font-extrabold text-stone-900">{servings}</span>
              <span className="block text-[10px] font-semibold text-stone-400 uppercase tracking-wider">servings</span>
            </div>
            <button
              onClick={() => setServings(servings + 1)}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-500 hover:bg-orange-100 active:scale-95 transition"
              aria-label="Increase servings"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats overview */}
      <div className="flex p-6 border-b border-stone-100 pb-6 overflow-x-auto gap-6 hide-scrollbar">
        <div className="flex flex-col whitespace-nowrap">
          <span className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1.5 flex items-center"><Clock size={14} className="mr-1" />Time</span>
          <span className="text-stone-900 font-bold">{recipe.prepTimeMinutes} mins</span>
        </div>
        <div className="flex flex-col whitespace-nowrap">
          <span className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1.5 flex items-center"><Flame size={14} className="mr-1" />Difficulty</span>
          <span className="text-stone-900 font-bold">{recipe.difficulty}</span>
        </div>
        <div className="flex flex-col whitespace-nowrap">
          <span className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1.5 flex items-center"><Utensils size={14} className="mr-1" />Yield</span>
          <span className="text-stone-900 font-bold">{recipe.servings || 2} Servings</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-100 p-2 gap-2">
        {(['ingredients', 'instructions', 'nutrition'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-sm font-bold capitalize rounded-xl transition ${
              activeTab === tab 
                ? 'bg-stone-900 text-white shadow-md' 
                : 'text-stone-500 hover:bg-stone-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'ingredients' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {recipe.ingredients.map((ing, idx) => {
              const isChecked = checkedIngredients.has(idx);
              return (
                <div 
                  key={idx} 
                  onClick={() => toggleIngredient(idx)}
                  className={`flex items-center p-4 rounded-2xl border transition-all cursor-pointer ${
                    isChecked ? 'border-orange-500/30 bg-orange-50/50' : 'border-stone-100 hover:border-stone-200'
                  }`}
                >
                  <div className={`mr-4 ${isChecked ? 'text-orange-500' : 'text-stone-300'}`}>
                    {isChecked ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </div>
                  <div className="flex-1">
                    <span className={`font-semibold text-lg ${isChecked ? 'text-stone-400 line-through' : 'text-stone-800'}`}>
                      {ing.name}
                    </span>
                  </div>
                  <div className="font-bold text-stone-500">{ing.quantity}</div>
                </div>
              );
            })}
          </motion.div>
        )}

        {activeTab === 'instructions' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <button
              onClick={() => setIsCooking(true)}
              className="w-full flex items-center justify-center py-4 bg-stone-900 text-white rounded-2xl font-bold shadow-lg active:scale-[0.98] transition-transform"
            >
              <Play size={20} className="mr-2 text-orange-400" />
              Start Cooking
            </button>
            {recipe.instructions.map((step, idx) => (
              <div key={idx} className="flex">
                <div className="flex-shrink-0 mr-6">
                  <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold flex items-center justify-center">
                    {idx + 1}
                  </div>
                </div>
                <div className="flex-1 pt-1">
                  <p className="text-stone-700 leading-relaxed text-lg">{step}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {activeTab === 'nutrition' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="bg-stone-50 p-6 rounded-3xl border border-stone-100 mb-6">
              <div className="text-center mb-8">
                <div className="text-5xl font-extrabold text-stone-900 mb-2">{totalCalories}</div>
                <div className="text-sm font-bold text-stone-400 uppercase tracking-widest">Calories for {servings} servings</div>
                <p className="text-xs text-stone-400 mt-1 font-medium">{caloriesPerServing} kcal per serving</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl flex items-center shadow-sm">
                  <div className="w-10 h-10 bg-red-100 text-red-500 rounded-full flex items-center justify-center mr-4">
                    <Dumbbell size={20} />
                  </div>
                  <div>
                    <div className="font-bold text-stone-900 text-lg">{recipe.nutritionalInfo.protein}g</div>
                    <div className="text-xs text-stone-500 font-medium">Protein</div>
                  </div>
                </div>
                
                <div className="bg-white p-4 rounded-2xl flex items-center shadow-sm">
                  <div className="w-10 h-10 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mr-4">
                    <Wheat size={20} />
                  </div>
                  <div>
                    <div className="font-bold text-stone-900 text-lg">{recipe.nutritionalInfo.carbohydrates}g</div>
                    <div className="text-xs text-stone-500 font-medium">Carbs</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {isCooking && <CookingMode recipe={recipe} onClose={() => setIsCooking(false)} />}
    </div>
  );
}
