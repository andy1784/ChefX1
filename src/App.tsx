import React, { useState } from 'react';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { PreferencesScreen } from './screens/PreferencesScreen';
import { CameraScreen } from './screens/CameraScreen';
import { RecipesScreen } from './screens/RecipesScreen';
import { RecipeDetailsScreen } from './screens/RecipeDetailsScreen';
import { PremiumScreen } from './screens/PremiumScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { GeneratedRecipe } from './lib/gemini';
import { Camera, ChefHat, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Screen = 'welcome' | 'preferences' | 'main' | 'recipes' | 'recipe_detail' | 'premium' | 'profile';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome');
  
  // App State
  const [preferences, setPreferences] = useState<string[]>([]);
  const [scannedIngredients, setScannedIngredients] = useState<string[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<GeneratedRecipe | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<GeneratedRecipe[]>([]);
  const [recipeDetailSource, setRecipeDetailSource] = useState<Screen>('recipes');

  const toggleSaveRecipe = (recipe: GeneratedRecipe) => {
    const isSaved = savedRecipes.some(r => r.title === recipe.title);
    if (isSaved) {
      setSavedRecipes(savedRecipes.filter(r => r.title !== recipe.title));
    } else {
      setSavedRecipes([...savedRecipes, recipe]);
    }
  };

  const openRecipe = (recipe: GeneratedRecipe, source: Screen) => {
    setSelectedRecipe(recipe);
    setRecipeDetailSource(source);
    setCurrentScreen('recipe_detail');
  };

  return (
    <div className="h-screen w-full bg-stone-900 overflow-hidden font-sans">
      {/* Mobile container constraint for desktop viewing */}
      <div className="max-w-md mx-auto h-full bg-white relative shadow-2xl flex flex-col">
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {currentScreen === 'welcome' && (
              <motion.div key="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="h-full">
                <WelcomeScreen onLogin={() => setCurrentScreen('preferences')} />
              </motion.div>
            )}
            
            {currentScreen === 'preferences' && (
              <motion.div key="pref" initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -300, opacity: 0 }} className="h-full">
                <PreferencesScreen 
                  initialPreferences={preferences}
                  onComplete={(prefs) => {
                    setPreferences(prefs);
                    setCurrentScreen(prefs.length > 0 ? 'profile' : 'main');
                  }} 
                />
              </motion.div>
            )}

            {currentScreen === 'main' && (
              <motion.div key="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                <CameraScreen 
                  onFindRecipes={(ingredients) => {
                    setScannedIngredients(ingredients);
                    setCurrentScreen('recipes');
                  }} 
                  onRecipeScanned={(recipe) => {
                    openRecipe(recipe, 'main');
                  }}
                />
              </motion.div>
            )}

            {currentScreen === 'recipes' && (
              <motion.div key="recipes" initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -300, opacity: 0 }} className="h-full">
                <RecipesScreen 
                  ingredients={scannedIngredients}
                  cuisines={preferences}
                  onBack={() => setCurrentScreen('main')}
                  onSelectRecipe={(recipe) => {
                    openRecipe(recipe, 'recipes');
                  }}
                />
              </motion.div>
            )}

            {currentScreen === 'recipe_detail' && selectedRecipe && (
              <motion.div key="detail" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", bounce: 0, duration: 0.4 }} className="h-full absolute inset-0 z-50 overflow-y-auto">
                <RecipeDetailsScreen 
                  recipe={selectedRecipe}
                  onBack={() => setCurrentScreen(recipeDetailSource)}
                  onSave={() => toggleSaveRecipe(selectedRecipe)}
                  isSaved={savedRecipes.some(r => r.title === selectedRecipe.title)}
                />
              </motion.div>
            )}

            {currentScreen === 'premium' && (
              <motion.div key="premium" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", bounce: 0, duration: 0.4 }} className="h-full absolute inset-0 z-50">
                <PremiumScreen onClose={() => setCurrentScreen('profile')} />
              </motion.div>
            )}

            {currentScreen === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                <ProfileScreen 
                  preferences={preferences}
                  savedRecipes={savedRecipes}
                  onEditPreferences={() => setCurrentScreen('preferences')}
                  onSelectRecipe={(recipe) => {
                    openRecipe(recipe, 'profile');
                  }}
                  onGoPremium={() => setCurrentScreen('premium')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        {['main', 'recipes', 'profile'].includes(currentScreen) && (
          <div className="h-20 bg-white border-t border-stone-100 flex items-center justify-around px-2 z-40">
            <button 
              onClick={() => setCurrentScreen('main')}
              className={`flex flex-col items-center justify-center w-16 h-16 ${currentScreen === 'main' ? 'text-orange-500' : 'text-stone-400 hover:text-stone-600'}`}
            >
              <Camera size={24} className="mb-1" />
              <span className="text-[10px] font-semibold uppercase tracking-widest">Scan</span>
            </button>

            <button 
              onClick={() => {
                setScannedIngredients([]); // Clear ingredients to show discover
                setCurrentScreen('recipes');
              }}
              className={`flex flex-col items-center justify-center w-16 h-16 ${currentScreen === 'recipes' ? 'text-orange-500' : 'text-stone-400 hover:text-stone-600'}`}
            >
              <ChefHat size={24} className="mb-1" />
              <span className="text-[10px] font-semibold uppercase tracking-widest">Recipes</span>
            </button>

            <button 
              onClick={() => setCurrentScreen('profile')}
              className={`flex flex-col items-center justify-center w-16 h-16 ${currentScreen === 'profile' ? 'text-orange-500' : 'text-stone-400 hover:text-stone-600'}`}
            >
              <User size={24} className="mb-1" />
              <span className="text-[10px] font-semibold uppercase tracking-widest">Profile</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
