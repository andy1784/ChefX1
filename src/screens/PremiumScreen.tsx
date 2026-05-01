import React from 'react';
import { Sparkles, Check, X } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export function PremiumScreen({ onClose }: Props) {
  return (
    <div className="min-h-screen bg-stone-900 text-white flex flex-col relative overflow-hidden">
      <button onClick={onClose} className="absolute top-6 right-6 p-2 z-20 text-stone-400 hover:text-white">
        <X size={24} />
      </button>

      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-orange-500/20 to-transparent"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-500 rounded-full mix-blend-screen filter blur-[100px] opacity-30"></div>

      <div className="px-8 pt-24 pb-8 flex-1 flex flex-col items-center justify-center relative z-10">
        <div className="w-20 h-20 bg-gradient-to-tr from-orange-600 to-yellow-500 rounded-2xl flex items-center justify-center transform rotate-12 mb-8 shadow-2xl shadow-orange-500/20">
          <Sparkles size={40} className="text-white" />
        </div>

        <h1 className="text-4xl font-extrabold text-center mb-4">Unlock the Full<br/>ChefX Experience</h1>
        <p className="text-stone-400 text-center text-lg mb-12">Cook smarter, eat better, and never waste ingredients again.</p>

        <div className="w-full max-w-sm space-y-4 mb-12">
          {[
            'Unlimited AI Pantry Scans',
            'Advanced Dietary Filters',
            'Exclusive Premium Recipes',
            'Ad-Free Experience',
            'Precise Macro Tracking'
          ].map((feature, i) => (
            <div key={i} className="flex items-center">
              <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center mr-4 flex-shrink-0">
                <Check size={14} className="text-orange-500" />
              </div>
              <span className="font-medium text-lg">{feature}</span>
            </div>
          ))}
        </div>

        <div className="w-full max-w-sm bg-stone-800 rounded-3xl p-6 border border-stone-700 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 px-4 py-1 bg-orange-500 text-xs font-bold uppercase rounded-bl-xl">Popular</div>
          <div className="text-stone-400 font-medium mb-1">Yearly Plan</div>
          <div className="flex items-baseline mb-2">
            <span className="text-4xl font-bold mr-1">$39.99</span>
            <span className="text-stone-400">/ year</span>
          </div>
          <p className="text-sm text-green-400 font-medium">Just $3.33 per month!</p>
        </div>

        <div className="w-full max-w-sm space-y-4">
          <button className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl font-bold text-lg shadow-lg shadow-orange-500/25 active:scale-95 transition-transform">
            Subscribe Now
          </button>
          
          <div className="text-center text-xs text-stone-500">
            By continuing, you agree to our <a href="#" className="underline">Terms</a> and <a href="#" className="underline">Privacy Policy</a>
          </div>
        </div>
      </div>
    </div>
  );
}
