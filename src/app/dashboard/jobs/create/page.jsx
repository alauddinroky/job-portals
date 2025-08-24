'use client';
import 'quill/dist/quill.snow.css';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';

// ✅ Initialize Firebase only once
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);
const auth = getAuth(app);

export default function JobCreatePage() {

  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    location: '',
    salaryRange: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  // ✅ Check if user is logged in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.replace('/login'); // Prevent back navigation to this page
      } else {
        setUser(currentUser);
      }
    });
    return () => unsub();
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('You must be logged in to create a job.');
      return;
    }

    // ✅ Basic validation
    if (!formData.title.trim() || !formData.department.trim() || !formData.description.trim()) {
      alert('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'jobPosts'), {
        ...formData,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });

      alert('✅ Job post created successfully!');
      router.push('/dashboard');
    } catch (error) {
      console.error('Error creating job:', error);
      alert('❌ Failed to create job: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-accent p-6 sm:p-8">
      {/* Back button */}
      <div className="mb-8 flex items-center">
        <button
          onClick={() => router.push('/dashboard')}
          className="mr-4 rounded-full bg-white p-2 text-textPrimary shadow-sm hover:bg-gray-100 transition-colors duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="text-3xl font-bold text-textPrimary">Create New Job Post</h1>
      </div>

      {/* Form */}
      <div className="w-full max-w-2xl mx-auto rounded-xl bg-white p-8 shadow-2xl sm:p-10">
        <form onSubmit={handleSave} className="space-y-6">
          {['title', 'department', 'location', 'salaryRange'].map((field) => (
            <div key={field}>
              <label htmlFor={field} className="block text-sm font-medium text-textPrimary mb-1">
                {field === 'salaryRange' ? 'Salary Range' : field.charAt(0).toUpperCase() + field.slice(1)}
              </label>
              <input
                id={field}
                name={field}
                type="text"
                value={formData[field]}
                onChange={handleChange}
                required={field !== 'location' && field !== 'salaryRange'}
                disabled={loading}
                autoFocus={field === 'title'}
                className="mt-1 block w-full rounded-md border border-border bg-white px-3 py-2 text-textPrimary shadow-sm focus:border-secondary focus:ring-secondary sm:text-sm transition-colors duration-200 disabled:opacity-50"
              />
            </div>
          ))}

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-textPrimary mb-1">
              Job Description
            </label>
            <textarea
              id="description"
              name="description"
              rows="6"
              value={formData.description}
              onChange={handleChange}
              required
              disabled={loading}
              className="mt-1 block w-full rounded-md border border-border bg-white px-3 py-2 text-textPrimary shadow-sm focus:border-secondary focus:ring-secondary sm:text-sm transition-colors duration-200 disabled:opacity-50"
            />
          </div>
          
          {/* Buttons */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              disabled={loading}
              className="inline-flex justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-textPrimary shadow-sm hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center rounded-md border border-transparent bg-primary px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-secondary transition-colors duration-200 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Job Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
