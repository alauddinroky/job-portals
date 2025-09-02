'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from '../../lib/firebase';
import Link from 'next/link';
import Navbar from '@/components/NavBar';
import { useAuth } from '@/lib/AuthContext';

// Reusable JobCard Component
const JobCard = ({ job, applicationsCount, onView, onDetails }) => (
  <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 sm:mb-4 gap-3">
        <div>
          <h3 
            className="text-lg sm:text-xl font-semibold text-gray-900 cursor-pointer hover:text-indigo-600 transition-colors duration-200"
            onClick={() => onDetails(job.id)}
          >
            {job.title || 'Untitled Job'}
          </h3>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">{job.department || 'No Department'}</p>
        </div>
        <span className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          {job.type || 'Full-time'}
        </span>
      </div>
      
      <div className="flex items-center text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
        <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
        <span>Posted: {job.date ? new Date(job.date).toLocaleDateString() : 'Unknown'}</span>
      </div>
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
        <div className="flex items-center">
          <svg className="w-4 sm:w-5 h-4 sm:h-5 mr-1.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          <span className="text-xs sm:text-sm font-medium text-gray-700">
            {applicationsCount} {applicationsCount === 1 ? 'Application' : 'Applications'}
          </span>
        </div>
        
        <button
          onClick={() => onView(job.id)}
          className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center"
        >
          View Submissions
          <svg className="w-4 h-4 ml-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
          </svg>
        </button>
      </div>
    </div>
  </div>
);

// Reusable SkeletonJobCard Component
const SkeletonJobCard = () => (
  <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden animate-pulse">
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start mb-3 sm:mb-4 gap-3">
        <div className="w-full sm:w-3/4">
          <div className="h-5 sm:h-6 bg-gray-200 rounded mb-2"></div>
          <div className="h-3 sm:h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="h-5 sm:h-6 bg-gray-200 rounded w-16"></div>
      </div>
      
      <div className="h-3 sm:h-4 bg-gray-200 rounded w-2/3 mb-3 sm:mb-4"></div>
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
        <div className="h-3 sm:h-4 bg-gray-200 rounded w-1/3"></div>
        <div className="h-8 sm:h-10 bg-gray-200 rounded-full w-full sm:w-32"></div>
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  // const [user, setUser] = useState(null);
  const [haveUser, setHaveUser] = useState(null)
  const [activeTab, setActiveTab] = useState('all');


  // Auth protection and job fetching
  // useEffect(() => {
  //   const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
  //     if (!currentUser) {
  //       router.push('/login');
  //     } else {
  //       setUser(currentUser);
  //       await fetchJobs(currentUser);
  //     }
  //   });

  //   return () => unsubscribe();
  // }, [router]);
  const { user, fetching } = useAuth();

  
  useEffect(() => {
    if (!fetching && !user) {
      router.push("/login");
    }
  }, [user, fetching, router]);

  // Fetch jobs when user is ready
  useEffect(() => {
    if (user) {
      fetchJobs(user); // pass user directly
    }
  }, [user, router]);

  const fetchJobs = async () => {
    try {
      // console.log('Fetching jobs...');
      const jobsQuery = query(
        collection(db, 'jobPosts'), where('createdBy', '==', user.uid)
      );
      const jobsSnapshot = await getDocs(jobsQuery);

      // console.log('Jobs snapshot size:', jobsSnapshot.size);

      const jobsData = await Promise.all(
        jobsSnapshot.docs.map(async (doc) => {
          const job = { id: doc.id, ...doc.data() };
          const applicationsQuery = query(
            collection(db, 'applications'),
            where('jobId', '==', job.id)
          );
          const applicationsSnapshot = await getDocs(applicationsQuery);
          // console.log(`Job ${job.id}: ${applicationsSnapshot.size} applications`);
          return { 
            ...job, 
            applications: applicationsSnapshot.size,
            status: job.status || 'active' // Ensure status defaults to 'active'
          };
        })
      );

      // console.log('Fetched jobs:', jobsData);
      setJobs(jobsData);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreateJob = () => router.push('/dashboard/jobs/create');
  const handleViewJob = (jobId) => router.push(`/dashboard/applicants/${jobId}`);
  const handleDetailsJob = (jobId) => router.push(`/jobs/${jobId}`);
  const handleSignOut = () => signOut(auth).then(() => router.push('/'));

  const filteredJobs = activeTab === 'all' 
    ? jobs 
    : jobs.filter(job => job.status === activeTab);

  // console.log('Filtered jobs:', filteredJobs);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100">
        
        {/* Loading State */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="h-8 sm:h-10 bg-gray-200 rounded w-48 sm:w-64 mb-4 sm:mb-0"></div>
            <div className="h-8 sm:h-10 bg-gray-200 rounded w-32 sm:w-40"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3].map((item) => (
              <SkeletonJobCard key={item} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">Job Dashboard</h1>
            <p className="text-gray-600 text-sm sm:text-base mt-2">
              Manage your job postings and review applications
              {user && <span> · Welcome, {user.email}</span>}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              onClick={handleSignOut}
              className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100 transition-colors text-xs sm:text-sm font-medium"
            >
              Sign Out
            </button>
            <button
              onClick={handleCreateJob}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center"
            >
              <svg className="w-4 sm:w-5 h-4 sm:h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              Create Job Post
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md">
            <div className="flex items-center">
              <div className="rounded-full bg-indigo-100 p-2 sm:p-3 mr-3 sm:mr-4">
                <svg className="w-5 sm:w-6 h-5 sm:h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Jobs</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{jobs.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md">
            <div className="flex items-center">
              <div className="rounded-full bg-green-100 p-2 sm:p-3 mr-3 sm:mr-4">
                <svg className="w-5 sm:w-6 h-5 sm:h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m7 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Active Jobs</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">
                  {jobs.filter(job => job.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md">
            <div className="flex items-center">
              <div className="rounded-full bg-cyan-100 p-2 sm:p-3 mr-3 sm:mr-4">
                <svg className="w-5 sm:w-6 h-5 sm:h-6 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                </svg>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Applications</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">
                  {jobs.reduce((total, job) => total + job.applications, 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6 sm:mb-8 overflow-x-auto">
          <nav className="flex space-x-4 sm:space-x-8">
            {['all', 'active', 'closed'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 sm:py-4 px-2 sm:px-4 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap capitalize ${
                  activeTab === tab 
                    ? 'border-indigo-600 text-indigo-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'all' ? 'All Jobs' : tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Jobs Grid */}
        {filteredJobs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                applicationsCount={job.applications}
                onView={handleViewJob}
                onDetails={handleDetailsJob}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-12 text-center">
            <svg className="w-12 sm:w-16 h-12 sm:h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-2">No job posts available</h3>
            <p className="text-gray-500 text-sm sm:text-base mb-6">
              {activeTab !== 'all' ? `You don't have any ${activeTab} jobs.` : 'Get started by creating your first job post.'}
            </p>
            <button
              onClick={handleCreateJob}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 inline-flex items-center"
            >
              Create Your First Job
            </button>
          </div>
        )}
      </div>
    </div>
  );
}