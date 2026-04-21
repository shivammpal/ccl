import React from 'react';
import { useAuth } from '../context/AuthContext';
import TeacherDashboard from './TeacherDashboard';
import StudentDashboard from './StudentDashboard';
import AdminDashboard from './AdminDashboard';
import Navbar from '../components/Navbar';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { userRole } = useAuth();

  if (userRole === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
            <p className="text-gray-500">Loading your profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (userRole === 'admin') {
    return <AdminDashboard />;
  }

  if (userRole === 'teacher') {
    return <TeacherDashboard />;
  }

  if (userRole === 'student') {
    return <StudentDashboard />;
  }

  // Fallback if role is broken or unknown
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-3xl mx-auto py-16 text-center">
        <p className="text-red-600 font-medium">Error: Invalid user role configured.</p>
      </div>
    </div>
  );
}
