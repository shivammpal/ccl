import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, GraduationCap } from 'lucide-react';

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  }

  return (
    <nav className="bg-[#0b0f19]/80 backdrop-blur-md shadow-glass sticky top-0 z-50 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-brand-500 neon-text" />
            <span className="font-bold text-xl text-white tracking-tight neon-text">S-Manager</span>
          </div>
          
          {currentUser && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400 hidden sm:block">
                {currentUser.email}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-900 bg-[#1f2937]/50 hover:bg-[#374151]/50 rounded-lg transition-colors border border-white/10 hover:border-brand-500/50 hover:shadow-neon-cyan"
              >
                <LogOut className="h-4 w-4 text-brand-400" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
