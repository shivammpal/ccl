import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { GraduationCap, Mail, Lock, Loader2, Users, BookOpen, Key } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student'); // Default role for signup
  const [collegeId, setCollegeId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [showRoleSelection, setShowRoleSelection] = useState(false);
  const [googleUser, setGoogleUser] = useState(null);

  const { login, signup, loginWithGoogle, setUserRole, logout } = useAuth();
  const navigate = useNavigate();

  async function handleGoogleSignin() {
    setError('');
    setLoading(true);
    try {
      const result = await loginWithGoogle();
      const user = result.user;
      
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists() && docSnap.data().role) {
        if (docSnap.data().role === 'student') {
          const q = query(collection(db, 'students'), where('email', '==', user.email));
          const querySnapshot = await getDocs(q);
          if (querySnapshot.empty) {
            await logout();
            setLoading(false);
            return setError('Teacher had not registered you');
          }
        }
        setUserRole(docSnap.data().role);
        navigate('/dashboard');
      } else {
        setGoogleUser(user);
        setShowRoleSelection(true);
      }
    } catch (err) {
      setError('Failed to sign in with Google. ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleSelectionSubmit(e) {
    e.preventDefault();
    if (!googleUser) return;
    setError('');
    setLoading(true);

    try {
      if (role === 'teacher') {
        const collegeIdRef = doc(db, 'college_ids', collegeId);
        const collegeIdSnap = await getDoc(collegeIdRef);
        
        if (!collegeIdSnap.exists() || !collegeIdSnap.data().active) {
            setLoading(false);
            return setError('Invalid College ID. Please contact your administrator.');
        }
      } else if (role === 'student') {
        const q = query(collection(db, 'students'), where('email', '==', googleUser.email));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
          setLoading(false);
          return setError('Teacher had not registered you');
        }
      }

      await setDoc(doc(db, 'users', googleUser.uid), {
        email: googleUser.email,
        role: role,
        createdAt: new Date().toISOString()
      }, { merge: true });

      setUserRole(role);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to save role. ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    
    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    if (!isLogin && role === 'teacher' && !collegeId.trim()) {
      return setError('College ID is required for teachers.');
    }

    try {
      setLoading(true);
      if (isLogin) {
        const userCred = await login(email, password);
        const userDoc = await getDoc(doc(db, 'users', userCred.user.uid));
        if (userDoc.exists() && userDoc.data().role === 'student') {
          const q = query(collection(db, 'students'), where('email', '==', email));
          const querySnapshot = await getDocs(q);
          if (querySnapshot.empty) {
            await logout();
            setLoading(false);
            return setError('Teacher had not registered you');
          }
        }
      } else {
        if (role === 'teacher') {
          const collegeIdRef = doc(db, 'college_ids', collegeId);
          const collegeIdSnap = await getDoc(collegeIdRef);
          
          if (!collegeIdSnap.exists() || !collegeIdSnap.data().active) {
              setLoading(false);
              return setError('Invalid College ID.');
          }
        } else if (role === 'student') {
          const q = query(collection(db, 'students'), where('email', '==', email));
          const querySnapshot = await getDocs(q);
          if (querySnapshot.empty) {
            setLoading(false);
            return setError('Teacher had not registered you');
          }
        }
        await signup(email, password, role);
      }
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to ' + (isLogin ? 'log in' : 'create account') + '. ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  if (showRoleSelection) {
    return (
      <div className="min-h-screen relative z-10 flex items-center justify-center p-4 text-brand-900">
        <div className="max-w-md w-full glass-panel p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white neon-text">Complete your profile</h2>
            <p className="text-gray-400 mt-2 text-sm">Please select your role to continue</p>
          </div>

          {error && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}

          <form onSubmit={handleRoleSelectionSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">I am a...</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex items-center justify-center gap-2 py-3 border rounded-lg text-sm font-medium transition-all ${role === 'student' ? 'border-brand-500 bg-[#1e293b] text-brand-400 shadow-[inset_0_0_10px_rgba(14,165,233,0.3)]' : 'border-white/10 bg-[#1f2937]/50 text-gray-400 hover:bg-[#374151]/50'}`}
                >
                  <BookOpen className="h-5 w-5" /> Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('teacher')}
                  className={`flex items-center justify-center gap-2 py-3 border rounded-lg text-sm font-medium transition-all ${role === 'teacher' ? 'border-brand-500 bg-[#1e293b] text-brand-400 shadow-[inset_0_0_10px_rgba(14,165,233,0.3)]' : 'border-white/10 bg-[#1f2937]/50 text-gray-400 hover:bg-[#374151]/50'}`}
                >
                  <Users className="h-5 w-5" /> Teacher
                </button>
              </div>
            </div>

            {role === 'teacher' && (
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">College ID</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={collegeId}
                    onChange={(e) => setCollegeId(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 glass-input rounded-lg"
                    placeholder="Enter admin-provided ID"
                  />
                </div>
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full py-3 px-4 neon-button rounded-lg font-medium flex justify-center items-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Continue'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative z-10 flex items-center justify-center p-4">
      <div className="max-w-md w-full glass-panel overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#1f2937] text-brand-500 mb-4 shadow-neon-cyan border border-brand-500/30">
              <GraduationCap className="h-8 w-8" />
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight neon-text">
              {isLogin ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Manage and track attendance securely in the cloud
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 flex items-start">
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleGoogleSignin}
            type="button"
            className="w-full flex justify-center items-center gap-3 py-2.5 px-4 mb-6 neon-button bg-[#1f2937]/50 rounded-lg text-sm font-medium text-white transition-all hover:bg-[#374151]/50 border-white/10 shadow-none hover:shadow-neon-cyan hover:border-brand-500/50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-transparent text-gray-400">Or continue with</span>
            </div>
          </div>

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
                  placeholder="you@example.com"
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
                <label className="block text-sm font-medium text-gray-400 mb-2">Account Type</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`flex items-center justify-center gap-2 py-2 border rounded-lg text-sm font-medium transition-all ${role === 'student' ? 'border-brand-500 bg-[#1e293b] text-brand-400 shadow-[inset_0_0_10px_rgba(14,165,233,0.3)]' : 'border-white/10 bg-[#1f2937]/50 text-gray-400 hover:bg-[#374151]/50'}`}
                  >
                    <BookOpen className="h-4 w-4" /> Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`flex items-center justify-center gap-2 py-2 border rounded-lg text-sm font-medium transition-all ${role === 'teacher' ? 'border-brand-500 bg-[#1e293b] text-brand-400 shadow-[inset_0_0_10px_rgba(14,165,233,0.3)]' : 'border-white/10 bg-[#1f2937]/50 text-gray-400 hover:bg-[#374151]/50'}`}
                  >
                    <Users className="h-4 w-4" /> Teacher
                  </button>
                </div>
              </div>
            )}

            {!isLogin && role === 'teacher' && (
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">College ID</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={collegeId}
                    onChange={(e) => setCollegeId(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 glass-input rounded-lg"
                    placeholder="Enter College ID"
                  />
                </div>
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full flex justify-center items-center py-3 px-4 neon-button rounded-lg font-medium transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isLogin ? 'Sign In' : 'Sign Up')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors hover:underline"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
