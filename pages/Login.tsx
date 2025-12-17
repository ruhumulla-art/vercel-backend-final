import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, ArrowRight, Lock, User } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@lorahalle.com');
  const [password, setPassword] = useState('admin123');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate Backend API Authentication (Firebase Auth)
    setTimeout(() => {
      if (email && password.length > 5) {
        localStorage.setItem('nexus_auth_token', 'mock-firebase-id-token');
        navigate('/');
      } else {
        setError('The account sign-in was incorrect or your account is disabled temporarily. Please wait and try again later.');
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#333333] flex flex-col items-center justify-center p-4 relative font-sans">
      
      {/* Brand Logo Area */}
      <div className="mb-8 text-center">
        <div className="inline-block p-4 border-2 border-[#eb5202] rounded-sm mb-4 bg-white/5 backdrop-blur-sm">
             <h1 className="text-4xl font-light text-white tracking-widest uppercase">Lora Halle</h1>
        </div>
        <p className="text-gray-400 text-sm tracking-widest uppercase">Admin Panel</p>
      </div>

      <div className="w-full max-w-[400px] bg-white rounded-sm shadow-2xl overflow-hidden relative">
        <div className="h-1 bg-[#eb5202] w-full absolute top-0"></div>
        
        {/* Header Section */}
        <div className="px-8 pt-8 pb-4 text-center">
          <h2 className="text-xl font-medium text-gray-800">Sign in to Admin</h2>
        </div>

        {/* Form Section */}
        <div className="px-8 pb-10">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-700 text-xs p-3 border-l-4 border-red-600">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-600">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <User size={16} className="text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#eb5202] focus:ring-1 focus:ring-[#eb5202] transition-all text-sm"
                  placeholder="user@lorahalle.com"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-gray-600">Password</label>
                <a href="#" className="text-xs text-[#eb5202] hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <Lock size={16} className="text-gray-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#eb5202] focus:ring-1 focus:ring-[#eb5202] transition-all text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-[#eb5202] hover:bg-[#d44900] text-white py-3 rounded-sm font-semibold transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed mt-4 text-sm uppercase tracking-wide"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                </>
              )}
            </button>
          </form>
        </div>
      </div>
      
      <p className="mt-8 text-gray-500 text-xs">
        &copy; 2024 Lora Halle Commerce Inc. All rights reserved.
      </p>
    </div>
  );
};
