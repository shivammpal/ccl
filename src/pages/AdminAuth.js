import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { ShieldAlert, Mail, Lock, Key, Loader2 } from 'lucide-react';

export default function AdminAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, signup, setUserRole } = useAuth();
  const navigate = useNavigate();

  const VALID_ADMIN_KEY = 'admin12345';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    if (!isLogin && adminKey !== VALID_ADMIN_KEY) {
      return setError('Invalid Admin Access Key.');
    }

    try {
      setLoading(true);
      if (isLogin) {
        const userCred = await login(email, password);
        const userDoc = await getDoc(doc(db, 'users', userCred.user.uid));
        
        if (userDoc.exists() && userDoc.data().role === 'admin') {
          setUserRole('admin');
        } else {
          throw new Error('Not authorized as Admin');
        }
      } else {
        await signup(email, password, 'admin');
        setUserRole('admin');
      }
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to ' + (isLogin ? 'log in' : 'create admin account') + '. ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative z-10 flex items-center justify-center p-4">
      <div className="absolute top-8 left-8">
        <button onClick={() => navigate('/login')} className="text-gray-400 hover:text-white transition group flex items-center gap-2">
            Back to Public Portal
        </button>
      </div>

      <div className="max-w-md w-full glass-panel overflow-hidden border-brand-500/30">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#1f2937] text-brand-500 mb-4 shadow-neon-cyan border border-brand-500/30">
              <ShieldAlert className="h-8 w-8 text-brand-500" />
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight neon-text">
              Admin Portal
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              {isLogin ? 'Log in to access the system core' : 'Register a new admin account'}
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-red-900/20 text-red-400 p-3 rounded-lg text-sm border border-red-500/30 flex items-start">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 glass-input rounded-lg"
                  placeholder="admin@system.local"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 glass-input rounded-lg"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-brand-500 mb-1">Admin Access Key</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key className="h-5 w-5 text-brand-500/50" />
                  </div>
                  <input
                    type="password"
                    required
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 glass-input border-brand-500/50 rounded-lg text-brand-300 placeholder-brand-500/20"
                    placeholder="Enter secret initialization key"
                  />
                </div>
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full flex justify-center items-center py-3 px-4 neon-button rounded-lg font-medium transition-all disabled:opacity-50 mt-6"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isLogin ? 'Authenticate' : 'Initialize')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors hover:underline"
            >
              {isLogin ? "Need to set up a new Admin?" : 'Return to Admin Login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
