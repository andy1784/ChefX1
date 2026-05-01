import React, { useState } from 'react';
import { ChefHat, ArrowRight, Lock } from 'lucide-react';

interface Props {
  onLogin: () => void;
}

export function WelcomeScreen({ onLogin }: Props) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col relative overflow-hidden">
      {/* Background illustrative elements */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 z-10">
        <div className="w-24 h-24 bg-orange-500 rounded-3xl flex items-center justify-center shadow-xl shadow-orange-500/30 mb-8 transform -rotate-3">
          <ChefHat size={48} className="text-white" />
        </div>
        
        <h1 className="text-4xl font-extrabold text-stone-900 mb-2 tracking-tight">ChefX</h1>
        <p className="text-stone-500 text-lg mb-10 text-center">Discover recipes in your pantry!</p>

        <div className="w-full max-w-sm space-y-4 bg-white p-8 rounded-3xl shadow-sm border border-stone-100">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
              placeholder="chef@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          {!isRegister && (
            <div className="flex justify-end">
              <button className="text-sm font-medium text-orange-600 hover:text-orange-500">
                Forgot Password?
              </button>
            </div>
          )}

          <button 
            onClick={onLogin}
            className="w-full py-4 bg-stone-900 hover:bg-stone-800 text-white rounded-2xl font-bold text-lg flex items-center justify-center space-x-2 transition-transform active:scale-95 shadow-md"
          >
            <span>{isRegister ? 'Register' : 'Login'}</span>
            <ArrowRight size={20} />
          </button>
        </div>

        <div className="mt-8">
          <p className="text-stone-500 font-medium text-sm">
            {isRegister ? 'Already have an account?' : 'New to ChefX?'}
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="ml-2 text-orange-600 font-bold hover:underline"
            >
              {isRegister ? 'Login here' : 'Create an account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
