'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../../../../lib/firebase';

// Reusable StatusBadge Component
const StatusBadge = ({ status }) => {
  const statusColors = {
    'Pending Review': 'bg-gray-100 text-gray-800',
    'Reviewed': 'bg-blue-100 text-blue-800',
    'Interviewing': 'bg-purple-100 text-purple-800',
    'Rejected': 'bg-red-100 text-red-800',
    'Hired': 'bg-green-100 text-green-800'
  };
  
  return (
    <span className={`inline-flex items-center px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-medium ${statusColors[status] || statusColors['Pending Review']}`}>
      {status}
    </span>
  );
};

// Reusable ActionButton Component
const ActionButton = ({ onClick, variant = 'primary', children, icon }) => {
  const variantStyles = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    secondary: 'bg-white border border-gray-300 hover:bg-gray-50 text-gray-700',
    danger: 'bg-red-600 hover:bg-red-700 text-white'
  };
  
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${variantStyles[variant]}`}
    >
      {icon && <span className="mr-1.5 sm:mr-2">{icon}</span>}
      {children}
    </button>
  );
};

// Reusable MessageBox Component
const MessageBox = ({ title, message, onClose, type = 'info' }) => {
  const typeIcons = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '❌'
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="p-4 sm:p-6">
          <div className="flex items-center mb-3 sm:mb-4">
            <span className="text-xl sm:text-2xl mr-2 sm:mr-3">{typeIcons[type]}</span>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900">{title}</h3>
          </div>
          <p className="text-gray-700 text-sm sm:text-base mb-4 sm:mb-6">{message}</p>
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="bg-indigo-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium hover:bg-indigo-700 transition-all duration-300"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable ApplicantCard Component
const ApplicantCard = ({ applicant, onDownloadResume, onChangeStatus }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-4 sm:mb-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between">
          <div className="flex items-start space-x-3 sm:space-x-4 mb-3 sm:mb-0">
            <div className="flex-shrink-0">
              <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-indigo-100 flex items-center justify-center text-lg sm:text-xl font-bold text-indigo-600">
                {applicant.name ? applicant.name.charAt(0).toUpperCase() : 'A'}
              </div>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{applicant.name || 'Unknown Applicant'}</h2>
              <p className="text-gray-600 text-xs sm:text-sm mt-1">
                Applied for: <span className="font-medium text-indigo-600">{applicant.jobTitle || 'Unknown Job'}</span>
              </p>
              <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <StatusBadge status={applicant.status || 'Pending Review'} />
                <span className="text-xs sm:text-sm text-gray-500">
                  Applied on: {applicant.timestamp ? new Date(applicant.timestamp.seconds * 1000).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex sm:hidden space-x-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors duration-200"
            >
              {isExpanded ? '▲' : '▼'}
            </button>
          </div>
        </div>
        
        <div className={`mt-4 sm:mt-6 ${isExpanded ? 'block' : 'hidden sm:block'}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Contact Information</h3>
              <div className="space-y-2">
                <div className="flex items-center">
                  <svg className="w-4 sm:w-5 h-4 sm:h-5 text-gray-400 mr-1.5 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  <span className="text-gray-700 text-xs sm:text-sm">{applicant.email || 'No email'}</span>
                </div>
                <div className="flex items-center">
                  <svg className="w-4 sm:w-5 h-4 sm:h-5 text-gray-400 mr-1.5 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                  </svg>
                  <span className="text-gray-700 text-xs sm:text-sm">{applicant.phone || 'Not provided'}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Application Details</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600 text-xs sm:text-sm">Applied on:</span>
                  <span className="text-gray-900 text-xs sm:text-sm">{applicant.timestamp ? new Date(applicant.timestamp.seconds * 1000).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 text-xs sm:text-sm">Status:</span>
                  <StatusBadge status={applicant.status || 'Pending Review'} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Cover Letter</h3>
            <div className="bg-gray-50 rounded-lg p-3 sm:p-4 max-h-32 sm:max-h-40 overflow-y-auto">
              <p className="text-gray-700 text-xs sm:text-sm whitespace-pre-wrap">{applicant.coverLetter || 'No cover letter provided.'}</p>
            </div>
          </div>
          
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 sm:space-x-3">
            <ActionButton 
              onClick={() => onDownloadResume(applicant)}
              icon="📄"
            >
              Download Resume
            </ActionButton>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <ActionButton 
                onClick={() => onChangeStatus(applicant.id, 'Interviewing')}
                variant="secondary"
                icon="📅"
              >
                Schedule Interview
              </ActionButton>
              <ActionButton 
                onClick={() => onChangeStatus(applicant.id, 'Reviewed')}
                variant="primary"
                icon="✓"
              >
                Mark as Reviewed
              </ActionButton>
              <ActionButton 
                onClick={() => onChangeStatus(applicant.id, 'Rejected')}
                variant="danger"
                icon="✕"
              >
                Reject
              </ActionButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function ApplicantProfilePage() {
  const router = useRouter();
  const params = useParams();
  const [applications, setApplications] = useState([]);
  const [jobDetails, setJobDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [user, setUser] = useState(null)

  // Auth protection
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push('/login');
      }else{
        setUser(currentUser)
        fetchData(currentUser)
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Fetch job details and applications

  const jobId = params.applicationId;
    const fetchData = async (user) => {
      try {
        
        if (!db) {
          throw new Error('Firestore database is not initialized.');
        }
        
        console.log('Fetching data for jobId:', jobId);

        // Fetch job details
        const jobDocRef = doc(db, 'jobPosts', jobId);
        const jobDoc = await getDoc(jobDocRef);
        
        if (jobDoc.exists()) {
          const jobData = jobDoc.data()
           if (jobData.createdBy !== user.uid) {
          setError("You don’t have permission to view this job.");
          return;
        }
          setJobDetails({ id: jobDoc.id, ...jobDoc.data() });
          console.log('Job details:', { id: jobDoc.id, ...jobDoc.data() });
        } else {
          console.warn('Job not found for ID:', jobId);
          setError('Job not found.');
        }

        // Fetch applications
        const applicationsRef = collection(db, 'applicants', jobId, 'applications');
        // const q = query(applicationsRef, where('jobId', '==', jobId));
        const querySnapshot = await getDocs(applicationsRef);

        const applicationsList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        console.log('Fetched applications:', applicationsList);
        
        setApplications(applicationsList);
        if (applicationsList.length === 0) {
          setError('No applications found for this job.');
        }
      } catch (e) {
        console.error('Error fetching data:', e);
        setError(`Failed to load data: ${e.message}`);
      } finally {
        setLoading(false);
      }
    };

  const handleDownloadResume = (applicant) => {
    setMessage({
      title: 'Download Initiated',
      message: `Simulating download of ${applicant.name || 'applicant'}'s resume. For a production app, you would handle this via a secure API.`,
      type: 'info'
    });
  };

  const handleChangeStatus = async (applicantId, newStatus) => {
    try {
      // const pathDB = `applicants, ${jobId}, applications, ${applicantId}`
      const applicantRef = doc(db, "applicants", jobId, "applications", applicantId);
      await updateDoc(applicantRef, {
        status: newStatus
      });
      
      setApplications(applications.map(app => 
        app.id === applicantId ? { ...app, status: newStatus } : app
      ));
      
      setMessage({
        title: 'Status Updated',
        message: `Application status has been updated to "${newStatus}".`,
        type: 'success'
      });
    } catch (error) {
      console.error('Error updating status:', error);
      setMessage({
        title: 'Update Failed',
        message: `Failed to update status: ${error.message}`,
        type: 'error'
      });
    }
  };

  const filteredApplications = statusFilter === 'all' 
    ? applications 
    : applications.filter(app => app.status === statusFilter);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100">
        
        {/* Loading State */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 text-sm sm:text-base">Loading applications...</p>
          </div>
        </div>
      </div>
    );
  }

if (error) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Error Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 sm:p-8 text-center">
            {/* Error Icon */}
            <div className="mx-auto w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
              <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
            </div>
            
            {/* Error Message */}
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Applications</h2>
            <p className="text-gray-700 mb-6">{error}</p>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => router.back()}
                className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-all duration-300 shadow-sm"
              >
                Go Back
              </button>
              <button
                onClick={() => router.push('/jobs')}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-all duration-300 shadow-sm flex items-center justify-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
                Browse Jobs
              </button>
            </div>
          </div>
          
          {/* Additional Help Section */}
          <div className="bg-gray-50 p-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Need help?</h3>
            <p className="text-xs text-gray-600 mb-3">Contact our support team for assistance</p>
            <button className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">
              Contact Support →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100">

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {message && (
          <MessageBox 
            title={message.title} 
            message={message.message} 
            type={message.type}
            onClose={() => setMessage(null)} 
          />
        )}
        
        {/* Header */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <button
              onClick={() => router.back()}
              className="inline-flex items-center text-indigo-600 hover:text-indigo-800 font-medium text-sm sm:text-base mb-3 sm:mb-4"
            >
              <svg className="w-4 sm:w-5 h-4 sm:h-5 mr-1.5 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
              </svg>
              Back to Dashboard
            </button>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">Applicants for {jobDetails?.title || 'Job'}</h1>
            <p className="text-gray-600 text-sm sm:text-base mt-2">
              {filteredApplications.length} application{filteredApplications.length !== 1 ? 's' : ''} found
            </p>
          </div>
          
          <div className="mt-3 sm:mt-0">
            <label htmlFor="status-filter" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Filter by status</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full sm:w-48 rounded-full border border-gray-300 bg-white py-1.5 sm:py-2 px-3 text-xs sm:text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            >
              <option value="all">All Applications</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Reviewed">Reviewed</option>
              <option value="Interviewing">Interviewing</option>
              <option value="Rejected">Rejected</option>
              <option value="Hired">Hired</option>
            </select>
          </div>
        </div>

        {/* Applications List */}
        <div>
          {filteredApplications.length > 0 ? (
            filteredApplications.map((applicant) => (
              <ApplicantCard
                key={applicant.id}
                applicant={applicant}
                onDownloadResume={handleDownloadResume}
                onChangeStatus={handleChangeStatus}
              />
            ))
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-12 text-center">
              <svg className="w-12 sm:w-16 h-12 sm:h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-2">No applications found</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                {statusFilter !== 'all' 
                  ? `No applications with status "${statusFilter}"`
                  : 'No applications have been submitted for this job yet.'
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}