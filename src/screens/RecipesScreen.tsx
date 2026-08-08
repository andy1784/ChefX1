import React, { useEffect, useState } from 'react';
import { generateRecipes, GeneratedRecipe } from '../lib/gemini';
import { ChefHat, Clock, Flame, Utensils, ChevronLeft, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DIETARY_CATEGORIES, DietaryCategory, getCuratedRecipes } from '../data/curatedRecipes';

interface Props {
  ingredients: string[];
  cuisines: string[];
  onBack: () => void;
  onSelectRecipe: (recipe: GeneratedRecipe) => void;
}

export function RecipesScreen({ ingredients, cuisines, onBack, onSelectRecipe }: Props) {
  const [recipes, setRecipes] = useState<GeneratedRecipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<'all' | DietaryCategory>('all');

  const isDiscover = ingredients.length === 0;

  useEffect(() => {
    if (isDiscover) {
      setRecipes(getCuratedRecipes(category));
      setLoading(false);
      return;
    }
    async function fetchRecipes() {
      setLoading(true);
      const generated = await generateRecipes(ingredients, cuisines);
      setRecipes(generated.length > 0 ? generated : getCuratedRecipes('all'));
      setLoading(false);
    }
    fetchRecipes();
  }, [ingredients, cuisines, category, isDiscover]);

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <div className="bg-white px-6 pt-12 pb-4 shadow-sm sticky top-0 z-10 flex items-center justify-between">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-stone-100 text-stone-600 transition">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-stone-900">{ingredients.length > 0 ? 'Matches' : 'Discover'}</h1>
        <button className="p-2 -mr-2 rounded-full hover:bg-stone-100 text-stone-600 transition">
          <Search size={22} />
        </button>
      </div>

      <div className="flex-1 p-6 flex flex-col">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-stone-900 mb-2">{ingredients.length > 0 ? 'Recipe Ideas' : 'Explore Recipes'}</h2>
          <p className="text-sm text-stone-500">
            {ingredients.length > 0 
              ? `Based on your ${ingredients.length} scanned ingredients`
              : 'Popular and healthy meals inspired by your preferences'}
          </p>
        </div>

        {isDiscover && (
          <div className="flex gap-2 overflow-x-auto hide-scrollbar mb-6 -mx-6 px-6">
            {[{ id: 'all' as const, label: 'All' }, ...DIETARY_CATEGORIES].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full font-semibold text-sm transition ${
                  category === cat.id
                    ? 'bg-stone-900 text-white shadow-md'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center pb-24">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="w-16 h-16 mb-6 rounded-full border-4 border-stone-200 border-t-orange-500"
            />
            <h3 className="text-lg font-bold text-stone-900 mb-2">Chef AI is cooking...</h3>
            <p className="text-stone-500 text-center max-w-xs">Generating personalized recipes based on your pantry and preferences.</p>
          </div>
        ) : (
          <div className="flex flex-col space-y-6 pb-24">
            <AnimatePresence>
              {recipes.map((recipe, index) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  key={index}
                  onClick={() => onSelectRecipe(recipe)}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-stone-100 cursor-pointer hover:shadow-md transition active:scale-[0.98]"
                >
                  <div className="h-40 bg-orange-100 flex items-center justify-center relative overflow-hidden">
                    <ChefHat size={48} className="text-orange-200" />
                    <div className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full font-bold text-xs text-orange-600 tracking-wide uppercase">
                      {recipe.cuisine}
                    </div>
                    {'category' in recipe && (
                      <div className="absolute top-4 right-4 px-3 py-1 bg-stone-900/80 backdrop-blur-sm rounded-full font-bold text-xs text-white tracking-wide uppercase">
                        {DIETARY_CATEGORIES.find(c => c.id === recipe.category)?.label}
                      </div>
                    )}
                  </div>
                  
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-stone-900 mb-2 leading-tight">{recipe.title}</h3>
                    <p className="text-stone-500 text-sm line-clamp-2 mb-4">{recipe.description}</p>
                    
                    <div className="flex items-center space-x-4 text-xs font-semibold text-stone-500 uppercase tracking-widest">
                      <div className="flex items-center">
                        <Clock size={16} className="text-orange-500 mr-1.5" />
                        {recipe.prepTimeMinutes}m
                      </div>
                      <div className="flex items-center">
                        <Flame size={16} className="text-orange-500 mr-1.5" />
                        {recipe.difficulty}
                      </div>
                      <div className="flex items-center">
                        <Utensils size={16} className="text-orange-500 mr-1.5" />
                        {recipe.ingredients.length} Ingred.
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
