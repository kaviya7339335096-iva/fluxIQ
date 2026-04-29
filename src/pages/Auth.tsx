import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, BrainCircuit, ShieldCheck, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type AuthMode = 'signin' | 'signup';

export default function Auth() {
  const [mode, setMode] = useState<AuthMode>('signup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    rememberMe: false
  });

  const toggleMode = () => {
    setMode(prev => prev === 'signin' ? 'signup' : 'signin');
    setError(null);
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) return "Required fields are missing.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return "Invalid email format.";
    if (formData.password.length < 8) return "Password must be at least 8 characters.";
    if (mode === 'signup') {
      if (!formData.fullName) return "Full Name is required.";
      if (formData.password !== formData.confirmPassword) return "Passwords do not match.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);

    const endpoint = mode === 'signin' ? '/api/login' : '/api/register';
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `${mode === 'signin' ? 'Login' : 'Registration'} failed`);
      }

      localStorage.setItem('fluxToken', data.token);
      localStorage.setItem('fluxUser', JSON.stringify(data.user));
      navigate('/analytics');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <motion.div 
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <div id="auth-container" className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          {/* Design Element: Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-3xl rounded-full -mr-32 -mt-32 pointer-events-none" />
          
          <div className="relative z-10">
            <div className="text-center space-y-3 mb-10">
              <motion.div 
                key={mode}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex p-4 bg-amber-500/10 rounded-2xl mb-2"
              >
                {mode === 'signup' ? (
                  <UserPlus className="text-amber-500 size-8" />
                ) : (
                  <BrainCircuit className="text-amber-500 size-8" />
                )}
              </motion.div>
              <h1 className="text-4xl font-black tracking-tight text-white uppercase">
                {mode === 'signup' ? 'Create' : 'System'}{' '}
                <span className="text-amber-500">{mode === 'signup' ? 'Account' : 'Login'}</span>
              </h1>
              <p className="text-neutral-500 font-medium text-sm tracking-wide max-w-xs mx-auto">
                {mode === 'signup' 
                  ? 'Provision your operative identity and join the Flux network.' 
                  : 'Verify your credentials to resume your intelligence session.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold uppercase tracking-widest flex items-center gap-3 overflow-hidden"
                  >
                    <div className="size-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Form Fields Container */}
              <div className="space-y-4">
                {mode === 'signup' && (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-2"
                  >
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 ml-1">Full Legal Name</label>
                    <div className="relative group">
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-600 group-focus-within:text-amber-500 transition-colors" size={18} />
                      <input 
                        type="text"
                        required
                        placeholder="John Doe"
                        className="w-full bg-black/40 border border-zinc-800 rounded-2xl py-4.5 pl-14 pr-5 text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500/50 transition-all font-medium text-sm"
                        value={formData.fullName}
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      />
                    </div>
                  </motion.div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 ml-1">Identity Handle (Email)</label>
                  <div className="relative group">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-600 group-focus-within:text-amber-500 transition-colors" size={18} />
                    <input 
                      type="email"
                      required
                      placeholder="operator@flux.iq"
                      className="w-full bg-black/40 border border-zinc-800 rounded-2xl py-4.5 pl-14 pr-5 text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500/50 transition-all font-medium text-sm"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600">Access Passkey</label>
                    {mode === 'signin' && (
                      <button type="button" className="text-[10px] font-black uppercase tracking-widest text-amber-500/60 hover:text-amber-500 transition-colors">
                        Lost Access?
                      </button>
                    )}
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-600 group-focus-within:text-amber-500 transition-colors" size={18} />
                    <input 
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="••••••••••••"
                      className="w-full bg-black/40 border border-zinc-800 rounded-2xl py-4.5 pl-14 pr-14 text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500/50 transition-all font-medium text-sm"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {mode === 'signup' && (
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-2"
                  >
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 ml-1">Verify Passkey</label>
                    <div className="relative group">
                      <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-600 group-focus-within:text-amber-500 transition-colors" size={18} />
                      <input 
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••••••"
                        className="w-full bg-black/40 border border-zinc-800 rounded-2xl py-4.5 pl-14 pr-5 text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500/50 transition-all font-medium text-sm"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                      />
                    </div>
                  </motion.div>
                )}

                {mode === 'signin' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3 px-1 pt-2"
                  >
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative">
                        <input 
                          type="checkbox" 
                          className="peer sr-only"
                          checked={formData.rememberMe}
                          onChange={(e) => setFormData({...formData, rememberMe: e.target.checked})}
                        />
                        <div className="size-5 rounded-md border border-zinc-800 bg-black/40 peer-checked:bg-amber-500 peer-checked:border-amber-500 transition-all flex items-center justify-center">
                          <div className="size-2 bg-black rounded-sm opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-neutral-600 group-hover:text-neutral-400 transition-colors">
                        Remember Device
                      </span>
                    </label>
                  </motion.div>
                )}
              </div>

              <div className="pt-6">
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black font-black uppercase tracking-[0.2em] py-5 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-amber-500/10"
                >
                  {loading ? (
                    <div className="size-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  ) : (
                    <>
                      {mode === 'signup' ? 'Initialize Identity' : 'Authenticate Session'}
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="relative py-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800/50"></div>
              </div>
              <div className="relative flex justify-center text-[9px] uppercase font-black tracking-[0.3em]">
                <span className="bg-zinc-900 px-6 text-neutral-700">Security Layer Protocol Alpha</span>
              </div>
            </div>

            <p className="text-center text-xs text-neutral-600 font-medium tracking-wide">
              {mode === 'signup' ? 'Detected existing operative?' : 'System identity not initialized?'} {' '}
              <button 
                onClick={toggleMode}
                className="text-amber-500 font-bold hover:text-amber-400 transition-colors underline decoration-2 underline-offset-4"
              >
                {mode === 'signup' ? 'Resume Session' : 'Provision Identity'}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
