import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { ShieldCheck, CheckCircle, AlertCircle, Loader2, Calendar } from 'lucide-react';

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [alreadyMarked, setAlreadyMarked] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    async function fetchData() {
      if (!currentUser) return;
      try {
        const today = new Date().toISOString().split('T')[0];
        const attendanceId = `${today}_${currentUser.uid}`;
        const docRef = doc(db, 'attendance', attendanceId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setAlreadyMarked(true);
        }

        // Fetch history
        const q = query(collection(db, 'attendance'), where('studentUid', '==', currentUser.uid));
        const querySnapshot = await getDocs(q);
        const records = [];
        querySnapshot.forEach((doc) => {
          records.push({ id: doc.id, ...doc.data() });
        });
        records.sort((a, b) => new Date(b.date) - new Date(a.date));
        setHistory(records);
      } catch (err) {
        console.error(err);
      }
    }

    fetchData();
  }, [currentUser, alreadyMarked]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!pin.trim()) return;

    setStatus('loading');
    setErrorMessage('');

    try {
      const sessionRef = doc(db, 'settings', 'daily_session');
      const sessionSnap = await getDoc(sessionRef);

      if (!sessionSnap.exists() || !sessionSnap.data().active) {
        setStatus('error');
        setErrorMessage('No active attendance session currently.');
        return;
      }

      if (sessionSnap.data().pin !== pin) {
        setStatus('error');
        setErrorMessage('Invalid PIN. Please ask your teacher for the current pin.');
        return;
      }

      const today = new Date().toISOString().split('T')[0];
      const attendanceId = `${today}_${currentUser.uid}`;
      
      await setDoc(doc(db, 'attendance', attendanceId), {
        studentUid: currentUser.uid,
        email: currentUser.email,
        date: today,
        timestamp: serverTimestamp(),
        status: 'Present'
      });

      setStatus('success');
      setAlreadyMarked(true);
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMessage('Failed to mark attendance. Try again.');
    }
  }

  return (
    <div className="min-h-screen relative z-10">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass-panel overflow-hidden p-8 text-center text-brand-900">
          <div className="w-16 h-16 bg-[#1f2937] rounded-full flex items-center justify-center mx-auto mb-6 shadow-neon-cyan border border-brand-500/30">
            <ShieldCheck className="h-8 w-8 text-brand-500" />
          </div>

          <h1 className="text-2xl font-bold text-white mb-2 neon-text">Daily Attendance</h1>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            Please enter the 6-digit PIN provided by your instructor to log your attendance for today.
          </p>

          {alreadyMarked ? (
            <div className="bg-brand-900/10 text-brand-400 p-6 rounded-xl border border-brand-500/30 inline-block w-full max-w-md shadow-neon-cyan">
              <CheckCircle className="h-8 w-8 text-brand-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white">You're all set!</h3>
              <p className="text-sm mt-1 text-gray-400">Your attendance for today has been recorded.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-xs mx-auto">
              {status === 'error' && (
                <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 flex items-center gap-2 text-left">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}
              
              <div className="mb-6">
                <input
                  type="text"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter PIN"
                  className="w-full text-center text-3xl font-mono tracking-widest py-3 px-4 glass-input rounded-xl outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'loading' || pin.length < 6}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 neon-button rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Log Attendance'}
              </button>
            </form>
          )}
        </div>

        {/* History Section */}
        <div className="mt-8 glass-panel overflow-hidden">
          <div className="px-6 py-5 border-b border-white/10 flex items-center gap-3 bg-[#1f2937]/30">
            <Calendar className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-white neon-text">Attendance Report</h2>
          </div>
          {history.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">
              No attendance records found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/5">
                <thead className="bg-[#1f2937]/50 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-brand-400 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-brand-400 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {history.map((record) => (
                    <tr key={record.id} className="hover:bg-[#374151]/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-brand-900">
                        {new Date(record.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-500/20 text-brand-400 border border-brand-500/30">
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
