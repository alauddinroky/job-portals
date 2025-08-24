// app/jobs/[jobid]/page.jsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase'; // adjust your Firebase import path

const JobDetailedPage = () => {
  const router = useRouter();
  const { jobid } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    if (!jobid) return;

    const fetchJob = async () => {
      try {
        const jobRef = doc(db, 'jobPosts', jobid); // jobs collection
        const jobSnap = await getDoc(jobRef);

        if (jobSnap.exists()) {
          setJob({ id: jobSnap.id, ...jobSnap.data() });
        } else {
          console.warn('No such job found!');
        }
      } catch (error) {
        console.error('Error fetching job:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobid]);

  const handleApply = () => {
    router.push(`/apply/${jobid}`);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!job) {
    return <div className="min-h-screen flex items-center justify-center">Job not found</div>;
  }

  return (
    <div className="min-h-screen bg-accent p-6 sm:p-8">
      {/* Back button and page title section */}
      <div className="mb-8 flex items-center">
        <button
          onClick={() => router.back()}
          className="mr-4 rounded-full bg-white p-2 text-textPrimary shadow-sm hover:bg-gray-100 transition-colors duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="text-3xl font-bold text-textPrimary">{job.title}</h1>
      </div>

      {/* Main job details container */}
      <div className="w-full max-w-4xl mx-auto rounded-xl bg-white p-8 shadow-2xl sm:p-10">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-textPrimary">{job.title}</h2>
            <p className="text-lg text-gray-600 mt-1">{job.department}</p>
          </div>
          <button
            onClick={handleApply}
            className="mt-4 sm:mt-0 inline-flex items-center rounded-md border border-transparent bg-primary px-8 py-3 text-sm font-medium text-white shadow-sm hover:bg-secondary transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2"
          >
            Apply Now
          </button>
        </div>

        {/* Quick details section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-t border-border py-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase">Location</p>
            <p className="mt-1 text-sm text-textPrimary">{job.location}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase">Salary</p>
            <p className="mt-1 text-sm text-textPrimary">{job.salaryRange}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase">Posted</p>
            <p className="mt-1 text-sm text-textPrimary">{job?.createdAt
    ? new Date(job.createdAt.seconds * 1000 + job.createdAt.nanoseconds / 1000000).toLocaleDateString()
    : "Date not available"}</p>
          </div>
        </div>
{/* {console.log(job)} */}
        {/* Job description */}
        <div>
          <h3 className="text-xl font-bold text-textPrimary mb-3">Job Description</h3>
          <p className="text-gray-700 leading-relaxed">{job.description}</p>
        </div>

        {/* Call to action */}
        <div className="mt-8 pt-6 border-t border-border text-center">
          <p className="text-sm text-gray-600 mb-4">
            Ready to join our team? Click the button below to apply.
          </p>
          <button
            onClick={handleApply}
            className="inline-flex items-center rounded-md border border-transparent bg-primary px-10 py-3 text-sm font-medium text-white shadow-sm hover:bg-secondary transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2"
          >
            Apply Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobDetailedPage;
