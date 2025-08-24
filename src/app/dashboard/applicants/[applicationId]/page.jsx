'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getFirestore, doc, getDocs, getDoc, collection, query, where } from 'firebase/firestore';
// import { initializeApp } from 'firebase/app';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../../../../lib/firebase';

// import { getAuth, signInAnonymously } from 'firebase/auth';

// Define the styles for the message box
const messageBoxStyles = {
  container: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50",
  box: "bg-white p-6 rounded-lg shadow-xl max-w-sm w-full mx-4",
  header: "text-xl font-bold mb-4",
  body: "text-gray-700 mb-6",
  button: "bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-opacity-80 transition-colors duration-200"
};

// Custom Message Box component
const MessageBox = ({ title, message, onClose }) => (
  <div className={messageBoxStyles.container}>
    <div className={messageBoxStyles.box}>
      <div className={messageBoxStyles.header}>{title}</div>
      <p className={messageBoxStyles.body}>{message}</p>
      <button onClick={onClose} className={messageBoxStyles.button}>OK</button>
    </div>
  </div>
);

// This component fetches and displays the profile for a single applicant.
const ApplicantProfilePage = () => {
  const router = useRouter();
  const params = useParams();
  const [applications, setApplications] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  // Use the Firebase config from environment variables for local development.
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push('/login');
      }
    });

    return () => unsub();
  }, []);
  useEffect(() => {
    
    // A function to set up Firebase and fetch the applicant data
    const fetchApplicantData = async () => {
      
      try {
        // The applicant ID is passed in the URL parameters.
        const jobId = params.applicationId;
        // Check for Firebase DB instance
        if (!db) {
          throw new Error('Firestore database is not initialized.');
        }
       // 1. Create a reference to the 'applications' collection.
        const applicationsRef = collection(db, 'applications');

        // 2. Create a query that filters applications by the jobId.
        const q = query(applicationsRef, where('jobId', '==', jobId));

        // 3. Get the documents that match the query.
        const querySnapshot = await getDocs(q);

        // 4. Map the documents to an array of application objects.
        const applicationsList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
         setApplications(applicationsList);
        if (applicationsList.length === 0) {
          setError('No applications found for this job.');
        }
 
      } catch (e) {
        console.error("Error fetching applicant:", e);
        setError(`Failed to load applicant data: ${e.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchApplicantData();
  }, [params.applicantId]); // Dependencies for useEffect

  // Handle resume download (simulated)
  const handleDownloadResume = () => {
    // In a real application, you would handle the file download here.
    // For now, we'll display a message box.
    setMessage({
      title: "Download Initiated",
      message: `Simulating download of ${applicant.name}'s resume. For a production app, you would handle this via a secure API.`
    });
  };

  // Handle status change (simulated)
  const handleChangeStatus = (newStatus) => {
    // In a real app, this would involve an API call to update the Firestore document.
    // We are just simulating the change and showing a message.
    setMessage({
      title: "Status Update",
      message: `The status for ${applicant.name} would be updated to: "${newStatus}".`
    });
    console.log(`Simulated status change to: ${newStatus}`);
  };

  // Function to determine the badge color based on the status
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'Reviewed':
        return 'bg-green-500 text-white';
      case 'Interviewing':
        return 'bg-blue-500 text-white';
      case 'Rejected':
        return 'bg-red-500 text-white';
      case 'Pending Review':
      default:
        return 'bg-gray-200 text-gray-800';
    }
  };

  // Show a loading state while fetching data
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl font-semibold">Loading applicant data...</div>
      </div>
    );
  }

  // Show an error message if data fetching failed
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl font-semibold text-red-500">{error}</div>
      </div>
    );
  }

  // Render the applicant profile once the data is available
  return (
    <div className="min-h-screen bg-gray-100 p-6 sm:p-8 font-sans">
      {message && <MessageBox title={message.title} message={message.message} onClose={() => setMessage(null)} />}
      
      <div className="mb-8 flex items-center">
        <button
          onClick={() => router.back()}
          className="mr-4 rounded-full bg-white p-2 text-gray-700 shadow-sm hover:bg-gray-200 transition-colors duration-200"
          aria-label="Go back"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="text-3xl font-bold text-gray-800">Applicant Profile</h1>
      </div>

      {applications.map((applicant)=>(
        <div key={applicant.id} className="w-full max-w-3xl mb-2 mx-auto rounded-xl bg-white p-8 shadow-2xl sm:p-10">
        <div className="flex items-center space-x-6 mb-8">
          <div className="flex-shrink-0">
            <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center text-3xl font-bold text-white">
              {applicant.name ? applicant.name.charAt(0).toUpperCase() : 'N/A'}
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-800">{applicant.name}</h2>
            <p className="text-gray-600 mt-1">Applied for: <span className="font-semibold text-primary">{applicant.jobTitle}</span></p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b border-gray-200 pb-2">Contact Information</h3>
            <ul className="space-y-3 text-gray-700">
              <li>
                <span className="font-medium">Email:</span> {applicant.email}
              </li>
              <li>
                <span className="font-medium">Phone:</span> {applicant.phone || 'Not provided'}
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b border-gray-200 pb-2">Application Details</h3>
            <ul className="space-y-3 text-gray-700">
              <li>
                <span className="font-medium">Submitted on:</span> {applicant.timestamp ? new Date(applicant.timestamp.seconds * 1000).toLocaleDateString() : 'N/A'}
              </li>
              <li>
                <span className="font-medium">Status:</span>
                <span
                  className={`inline-flex ml-2 px-2 py-1 leading-5 font-semibold rounded-full text-xs ${getStatusBadgeColor(applicant.status)}`}
                >
                  {applicant.status || 'Pending Review'}
                </span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-gray-200">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Cover Letter</h3>
          <p className="whitespace-pre-wrap text-gray-700">{applicant.coverLetter}</p>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <button
            onClick={handleDownloadResume}
            className="flex-shrink-0 inline-flex items-center rounded-md border border-transparent bg-secondary px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-opacity-80 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Download Resume
          </button>
          
          <div className="flex space-x-4">
            <button
              onClick={() => handleChangeStatus('Interviewing')}
              className="inline-flex justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Schedule Interview
            </button>
            <button
              onClick={() => handleChangeStatus('Reviewed')}
              className="inline-flex justify-center rounded-md border border-transparent bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-secondary transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2"
            >
              Mark as Reviewed
            </button>
          </div>
        </div>
      </div>
      ))}
    </div>
  );
};

export default ApplicantProfilePage;
