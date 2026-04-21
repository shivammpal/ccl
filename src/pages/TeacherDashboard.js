import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs, deleteDoc, doc, setDoc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Loader2, Users, Key, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudents();
    fetchSession();
  }, []);

  async function fetchStudents() {
    try {
      const querySnapshot = await getDocs(collection(db, 'students'));
      const studentData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setStudents(studentData);
    } catch (error) {
      console.error("Error fetching students: ", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchSession() {
    try {
      const docRef = doc(db, 'settings', 'daily_session');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSessionInfo(docSnap.data());
      }
    } catch (error) {
      console.error("Error fetching session: ", error);
    }
  }

  async function handleDelete(id) {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await deleteDoc(doc(db, 'students', id));
        setStudents(students.filter(student => student.id !== id));
      } catch (error) {
        console.error("Error deleting student: ", error);
      }
    }
  }

  async function toggleAttendance(start) {
    const docRef = doc(db, 'settings', 'daily_session');
    
    if (start) {
      // Generate 6 digit pin
      const pin = Math.floor(100000 + Math.random() * 900000).toString();
      const today = new Date().toISOString().split('T')[0];
      const data = { active: true, pin, date: today };
      await setDoc(docRef, data);
      setSessionInfo(data);
    } else {
      const data = { active: false, pin: null, date: null };
      await setDoc(docRef, data);
      setSessionInfo(data);
    }
  }

  return (
    <div className="min-h-screen relative z-10 text-brand-900">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Attendance Control Panel */}
        <div className="glass-panel overflow-hidden mb-8 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2 neon-text">
                <Clock className="h-5 w-5 text-brand-500" />
                Attendance Control
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Manage today's attendance session to prevent proxies.
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {sessionInfo?.active ? (
                <>
                  <div className="bg-[#1f2937]/80 px-4 py-2 rounded-lg border border-brand-500/30 shadow-[inset_0_0_10px_rgba(14,165,233,0.2)]">
                    <span className="text-xs text-brand-500 font-semibold uppercase tracking-wider block mb-0.5">CURRENT PIN</span>
                    <span className="text-2xl font-mono font-bold text-white tracking-widest">{sessionInfo.pin}</span>
                  </div>
                  <button
                    onClick={() => toggleAttendance(false)}
                    className="px-5 py-2.5 bg-red-600/80 text-white font-medium rounded-lg hover:bg-red-500 transition border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                  >
                    Close Log
                  </button>
                </>
              ) : (
                <button
                  onClick={() => toggleAttendance(true)}
                  className="flex items-center gap-2 px-5 py-2.5 neon-button rounded-lg transition"
                >
                  <Key className="h-4 w-4" />
                  Generate Initial PIN
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Student Directory Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white neon-text">Student Directory</h1>
            <p className="text-sm text-gray-400 mt-1">Manage and view all registered students</p>
          </div>
          <button
            onClick={() => navigate('/add')}
            className="flex items-center gap-2 px-4 py-2 neon-button rounded-lg transition font-medium text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Student
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
          </div>
        ) : students.length === 0 ? (
          <div className="text-center glass-panel p-12">
            <Users className="h-12 w-12 text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white">No students found</h3>
            <p className="mt-1 text-sm text-gray-400">Get started by adding a new student.</p>
          </div>
        ) : (
          <div className="glass-panel overflow-hidden">
            <table className="min-w-full divide-y divide-white/5">
              <thead className="bg-[#1f2937]/50 border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Student Name</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Course</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-[#374151]/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-brand-500/20 shadow-neon-cyan border border-brand-500/30 flex items-center justify-center text-brand-400 font-bold">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-white">{student.name}</div>
                          <div className="text-sm text-gray-400">ID: {student.id.slice(0, 8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{student.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 text-xs font-medium bg-brand-500/20 text-brand-400 border border-brand-500/30 rounded-full">
                        {student.course}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => navigate(`/edit/${student.id}`, { state: student })}
                          className="text-gray-400 hover:text-brand-500 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(student.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
