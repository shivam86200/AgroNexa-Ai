import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Sprout, Phone, Lock, ArrowRight, ShieldCheck, User } from 'lucide-react';

interface AuthViewProps {
  mode: 'login' | 'register';
  onNavigate: (path: string) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ mode, onNavigate }) => {
  const { login, switchDemoUser } = useAuth();
  const { showToast } = useToast();

  const [phone, setPhone] = useState('+91 98765 43210');
  const [name, setName] = useState('Shivam Kumar Singh');
  const [district, setDistrict] = useState('Jalandhar');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login('farmer');
    showToast({
      type: 'success',
      title: mode === 'login' ? 'Welcome Back!' : 'Registration Complete',
      message: 'Logged in as Shivam Kumar Singh (Jalandhar, Punjab)',
    });
    onNavigate('/dashboard');
  };

  const handleDemoSignIn = (role: 'farmer' | 'expert' | 'admin') => {
    switchDemoUser(role);
    showToast({
      type: 'success',
      title: 'Demo Persona Activated',
      message: `Signed in as ${role.toUpperCase()}`,
    });
    onNavigate('/dashboard');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-stone-200 p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center mx-auto shadow-sm">
            <Sprout className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            {mode === 'login' ? 'Sign in to AgroNexa AI' : 'Create Your Farmer Account'}
          </h1>
          <p className="text-xs text-stone-500">
            {mode === 'login'
              ? 'Access crop health diagnostics and microclimate spray advisories.'
              : 'Join thousands of farmers using verified AI for healthier crops.'}
          </p>
        </div>

        {/* Quick Demo Persona Shortcuts */}
        <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2 text-xs">
          <span className="font-semibold text-stone-700 block text-[11px] uppercase tracking-wider text-center">
            One-Click Demo Sign-in:
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => handleDemoSignIn('farmer')}
              className="py-2 px-1 bg-white hover:bg-emerald-50 text-emerald-900 font-semibold rounded-lg border border-stone-200 hover:border-emerald-300 transition-colors text-center text-[11px]"
            >
              🌾 Farmer
            </button>
            <button
              onClick={() => handleDemoSignIn('expert')}
              className="py-2 px-1 bg-white hover:bg-emerald-50 text-emerald-900 font-semibold rounded-lg border border-stone-200 hover:border-emerald-300 transition-colors text-center text-[11px]"
            >
              🔬 Scientist
            </button>
            <button
              onClick={() => handleDemoSignIn('admin')}
              className="py-2 px-1 bg-white hover:bg-emerald-50 text-emerald-900 font-semibold rounded-lg border border-stone-200 hover:border-emerald-300 transition-colors text-center text-[11px]"
            >
              🏛️ Admin
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {mode === 'register' && (
            <div>
              <label className="block text-stone-600 font-semibold mb-1">Farmer Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl"
              />
            </div>
          )}

          <div>
            <label className="block text-stone-600 font-semibold mb-1">Mobile Number (OTP Login)</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl font-mono text-sm"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-stone-600 font-semibold mb-1">District / State</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <span>{mode === 'login' ? 'Sign In with OTP' : 'Complete Registration'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-stone-500">
          {mode === 'login' ? (
            <p>
              New to AgroNexa?{' '}
              <button
                onClick={() => onNavigate('/register')}
                className="text-emerald-700 font-semibold hover:underline"
              >
                Register your farm
              </button>
            </p>
          ) : (
            <p>
              Already registered?{' '}
              <button
                onClick={() => onNavigate('/login')}
                className="text-emerald-700 font-semibold hover:underline"
              >
                Sign in to your account
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
