import React, { useState } from 'react';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import Navbar from '../components/Navbar';
import { Settings, Copy, CheckCircle, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const [generatedId, setGeneratedId] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate() {
    setLoading(true);
    setError('');
    try {
      const newId = 'COL-' + Math.floor(100000 + Math.random() * 900000).toString();
      await setDoc(doc(db, 'college_ids', newId), {
        createdAt: new Date().toISOString(),
        active: true
      });
      setGeneratedId(newId);
      setCopied(false);
    } catch (err) {
      console.error(err);
      setError('Failed to generate setting. Please check your permissions.');
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (generatedId) {
      navigator.clipboard.writeText(generatedId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="min-h-screen relative z-10 text-brand-900">
      <Navbar />
      
      <main className="max-w-xl mx-auto px-4 py-16">
        <div className="glass-panel p-8 text-center items-center flex flex-col">
          <div className="w-16 h-16 bg-[#1f2937] border border-white/10 rounded-full flex items-center justify-center mb-6 shadow-neon-cyan">
            <Settings className="h-8 w-8 text-brand-500" />
          </div>

          <h1 className="text-2xl font-bold text-white mb-2 neon-text">College ID Generator</h1>
          <p className="text-gray-400 mb-8 max-w-md">
            Generate valid College IDs for teachers to securely sign up. Give this ID to authorized staff.
          </p>

          {error && (
            <div className="mb-6 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 w-full">
              {error}
            </div>
          )}

          <div className="w-full">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 neon-button rounded-xl font-bold disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Generate New ID'}
            </button>
          </div>

          {generatedId && (
            <div className="mt-8 w-full p-6 bg-[#111827]/80 border border-brand-500/30 rounded-xl flex items-center justify-between gap-4 shadow-glass hidden-overflow">
              <div>
                <p className="text-xs font-semibold text-brand-400 uppercase tracking-wider mb-1 text-left">Generated ID</p>
                <p className="text-2xl font-mono font-bold text-white tracking-widest">{generatedId}</p>
              </div>
              <button
                onClick={handleCopy}
                className="p-3 bg-[#1f2937]/50 rounded-lg border border-white/10 hover:border-brand-500/50 hover:bg-[#374151]/50 transition text-brand-400"
                title="Copy to clipboard"
              >
                {copied ? <CheckCircle className="h-5 w-5 text-green-400" /> : <Copy className="h-5 w-5" />}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
