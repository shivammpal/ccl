import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, updateDoc, doc } from 'firebase/firestore';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, User, Mail, BookOpen, Calendar } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function StudentForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    course: '',
    year: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const isEditMode = Boolean(id);

  useEffect(() => {
    if (isEditMode && location.state) {
      setFormData({
        name: location.state.name,
        email: location.state.email,
        course: location.state.course,
        year: location.state.year,
      });
    }
  }, [isEditMode, location]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditMode) {
        const studentRef = doc(db, 'students', id);
        await updateDoc(studentRef, formData);
      } else {
        await addDoc(collection(db, 'students'), formData);
      }
      navigate('/dashboard');
    } catch (error) {
      console.error("Error saving document: ", error);
      alert('Error saving student. See console log for details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative z-10">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm text-brand-400 hover:text-brand-300 transition-colors mb-6 font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </button>

        <div className="glass-panel overflow-hidden">
          <div className="px-8 py-6 border-b border-white/10">
            <h2 className="text-xl font-bold text-white neon-text">
              {isEditMode ? 'Edit Student Details' : 'Add New Student'}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              {isEditMode ? 'Update the student information below.' : 'Fill in the information to register a new student.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 glass-input rounded-lg"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 glass-input rounded-lg"
                    placeholder="john@university.edu"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Course / Major</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <BookOpen className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="course"
                    required
                    value={formData.course}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 glass-input rounded-lg"
                    placeholder="Computer Science"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Year of Study</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-gray-500" />
                  </div>
                  <select
                    name="year"
                    required
                    value={formData.year}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 glass-input rounded-lg appearance-none [&>option]:bg-gray-800"
                  >
                    <option value="" disabled>Select Year</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Alumni">Alumni</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 text-sm font-medium text-brand-400 bg-transparent border border-white/10 rounded-lg hover:bg-white/5 focus:outline-none transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium neon-button rounded-lg focus:outline-none disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {isEditMode ? 'Update Student' : 'Save Student'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
