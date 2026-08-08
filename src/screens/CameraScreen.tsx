import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Camera, RefreshCw, Sparkles, ChefHat, Plus, X, Image as ImageIcon, ScanText } from 'lucide-react';
import { identifyIngredientsFromImage, generateRecipeFromImage, GeneratedRecipe } from '../lib/gemini';
import { getIngredientSuggestions } from '../lib/ingredientSuggestions';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  onFindRecipes: (ingredients: string[]) => void;
  onRecipeScanned: (recipe: GeneratedRecipe) => void;
}

export function CameraScreen({ onFindRecipes, onRecipeScanned }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isScanning, setIsScanning] = useState(false);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  type ScanMode = 'ingredients' | 'dish';
  const [scanMode, setScanMode] = useState<ScanMode>('ingredients');

  // Manual ingredient entry
  const [manualIngredient, setManualIngredient] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);

  useEffect(() => {
    startCamera();
    return () => {
      // stopCamera reads streamRef so cleanup always sees the live stream,
      // even though this effect only runs once.
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: { ideal: "environment" } } 
      });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      setCameraError(err.message || "Could not access camera. Please use upload.");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
  };

  const handleScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsScanning(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    let width = video.videoWidth;
    let height = video.videoHeight;
    const MAX_SIZE = 800;
    
    if (width > MAX_SIZE || height > MAX_SIZE) {
      if (width > height) {
        height = Math.round((height * MAX_SIZE) / width);
        width = MAX_SIZE;
      } else {
        width = Math.round((width * MAX_SIZE) / height);
        height = MAX_SIZE;
      }
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(video, 0, 0, width, height);
      // Get jpeg to keep size manageable
      const base64Image = canvas.toDataURL('image/jpeg', 0.8);
      
      if (scanMode === 'ingredients') {
        const identified = await identifyIngredientsFromImage(base64Image);
        setIngredients(identified);
        setShowResults(true);
      } else {
        const recipe = await generateRecipeFromImage(base64Image);
        if (recipe) {
          onRecipeScanned(recipe);
        } else {
          // Handle error gracefully if needed
          alert("Couldn't identify a recipe from this image.");
        }
      }
    }
    
    setIsScanning(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = canvasRef.current;
        if (!canvas) {
          setIsScanning(false);
          return;
        }

        let width = img.width;
        let height = img.height;
        const MAX_SIZE = 800;

        if (width > MAX_SIZE || height > MAX_SIZE) {
          if (width > height) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          } else {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const base64Image = canvas.toDataURL('image/jpeg', 0.8);
          
          if (scanMode === 'ingredients') {
            const identified = await identifyIngredientsFromImage(base64Image);
            setIngredients(identified);
            setShowResults(true);
          } else {
            const recipe = await generateRecipeFromImage(base64Image);
            if (recipe) {
              onRecipeScanned(recipe);
            } else {
              alert("Couldn't identify a recipe from this image.");
            }
          }
        }
        setIsScanning(false);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
    // Reset file input so the same file can be selected again
    event.target.value = '';
  };

  const addManualIngredient = () => {
    if (manualIngredient.trim() !== "") {
      setIngredients([...ingredients, manualIngredient.trim()]);
      setManualIngredient("");
      setShowManualInput(false);
    }
  };

  const suggestions = useMemo(() => getIngredientSuggestions(ingredients), [ingredients]);

  const addSuggestedIngredient = (ingredient: string) => {
    if (!ingredients.some((item) => item.toLowerCase() === ingredient)) {
      setIngredients([...ingredients, ingredient]);
    }
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const restartScan = () => {
    setShowResults(false);
    setIngredients([]);
  };

  return (
    <div className="relative h-screen bg-black overflow-hidden flex flex-col">
      {/* Video Element */}
      <video 
        ref={videoRef} 
        autoPlay 
        muted
        playsInline 
        className="absolute inset-0 w-full h-full object-cover opacity-80"
      />
      <canvas ref={canvasRef} className="hidden" />
      <input 
        type="file" 
        accept="image/jpeg, image/png, image/webp" 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileUpload}
      />

      {/* Top Bar */}
      <div className="absolute top-0 inset-x-0 p-6 z-10 bg-gradient-to-b from-black/70 to-transparent flex flex-col pt-8">
        <h1 className="text-white font-bold text-xl flex items-center mb-4">
          <ChefHat className="mr-2 text-orange-500" />
          ChefX Scan
        </h1>
        
        {!showResults && !isScanning && (
          <div className="flex bg-black/40 backdrop-blur-md rounded-2xl p-1 w-full max-w-xs border border-white/10">
            <button
              onClick={() => setScanMode('ingredients')}
              className={`flex-1 flex items-center justify-center py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
                scanMode === 'ingredients' ? 'bg-orange-500 text-white shadow-md' : 'text-stone-400 hover:text-white'
              }`}
            >
              Ingredients
            </button>
            <button
              onClick={() => setScanMode('dish')}
              className={`flex-1 flex items-center justify-center py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
                scanMode === 'dish' ? 'bg-orange-500 text-white shadow-md' : 'text-stone-400 hover:text-white'
              }`}
            >
              Recipe/Dish
            </button>
          </div>
        )}
      </div>

      {cameraError && !showResults && !isScanning && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-black/80 z-0">
          <Camera size={48} className="text-stone-500 mb-4" />
          <p className="text-stone-300 mb-2 font-medium">Camera unavailable</p>
          <p className="text-stone-500 text-sm">{cameraError}</p>
          <p className="text-stone-400 mt-6 max-w-xs text-sm">You can still upload an image of your ingredients to continue.</p>
        </div>
      )}

      {isScanning && (
        <div className="absolute inset-0 bg-black/60 z-20 flex flex-col items-center justify-center">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full mb-4"
          />
          <p className="text-white font-semibold animate-pulse">AI is identifying ingredients...</p>
        </div>
      )}

      {/* Main Scan Button */}
      {!showResults && !isScanning && (
        <div className="absolute bottom-24 inset-x-0 flex justify-center items-center gap-6 z-10 px-8">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className={`${cameraError ? 'w-20 h-20 shadow-lg shadow-stone-500/30' : 'w-14 h-14'} bg-stone-900/60 backdrop-blur-sm border-2 border-stone-400/50 rounded-full flex items-center justify-center transform transition hover:bg-stone-800/80 active:scale-95`}
            aria-label="Upload Image"
          >
            <ImageIcon className="text-white" size={cameraError ? 32 : 24} />
          </button>
          
          {!cameraError && (
            <button 
              onClick={handleScan}
              className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/50 border-4 border-white transform transition active:scale-95 z-20"
            >
              <Camera className="text-white" size={32} />
            </button>
          )}
          
          {!cameraError && <div className="w-14 h-14" />} {/* Spacer to keep camera button centered */}
        </div>
      )}

      {/* Results Overlay */}
      <AnimatePresence>
        {showResults && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="absolute inset-x-0 bottom-0 bg-white rounded-t-3xl shadow-2xl z-30 flex flex-col max-h-[80vh]"
          >
            <div className="p-6 pb-2 border-b border-stone-100 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-stone-900">Ingredients</h2>
                <p className="text-stone-500 text-sm">{ingredients.length} items detected</p>
              </div>
              <button onClick={restartScan} className="p-2 bg-stone-100 text-stone-600 rounded-full hover:bg-stone-200 transition">
                <RefreshCw size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex flex-wrap gap-2 mb-4">
                {ingredients.map((item, index) => (
                  <div key={index} className="px-4 py-2 bg-orange-100 text-orange-800 rounded-xl font-medium flex items-center">
                    {item}
                    <button onClick={() => removeIngredient(index)} className="ml-2 text-orange-500 hover:text-orange-700">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {suggestions.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-2 flex items-center">
                    <Sparkles size={14} className="text-orange-500 mr-1" />
                    Suggestions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion.ingredient}
                        onClick={() => addSuggestedIngredient(suggestion.ingredient)}
                        className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm font-medium text-stone-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700 transition flex items-center"
                      >
                        <Plus size={14} className="mr-1" />
                        {suggestion.ingredient}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showManualInput ? (
                <div className="flex gap-2 mb-4">
                  <input 
                    type="text" 
                    value={manualIngredient}
                    onChange={(e) => setManualIngredient(e.target.value)}
                    placeholder="E.g., Salt"
                    className="flex-1 px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:border-orange-500"
                    autoFocus
                    onKeyDown={(e) => { if (e.key === 'Enter') addManualIngredient() }}
                  />
                  <button onClick={addManualIngredient} className="bg-stone-900 text-white px-4 rounded-xl font-medium">Add</button>
                </div>
              ) : (
                <button 
                  onClick={() => setShowManualInput(true)}
                  className="w-full py-4 border-2 border-dashed border-stone-200 text-stone-500 rounded-2xl font-medium flex items-center justify-center hover:bg-stone-50 transition"
                >
                  <Plus size={20} className="mr-2" /> Add missing ingredient
                </button>
              )}
            </div>

            <div className="p-6 pt-2 bg-stone-50 border-t border-stone-100 rounded-b-3xl">
              <button 
                onClick={() => onFindRecipes(ingredients)}
                disabled={ingredients.length === 0}
                className="w-full py-4 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-bold flex items-center justify-center space-x-2 transition"
              >
                <Sparkles size={20} className="text-orange-400" />
                <span>Find Recipes</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
