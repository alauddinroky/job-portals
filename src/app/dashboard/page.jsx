'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../../lib/firebase';

const JobCard = ({ job, applicationsCount, onView , handleDetails}) => (
  <div className="rounded-xl bg-white p-6 shadow-md transition hover:shadow-lg">
    <h3 className="cursor-pointer text-xl font-semibold" onClick={() => handleDetails(job.id)}>{job.title}</h3>
    <p className="text-gray-500 text-sm mt-1">{job.department}</p>
    <div className="mt-4 flex justify-between text-sm text-gray-600">
      <span className="text-xs">Posted: {job.date}</span>
      <span className="text-sm font-semibold text-primary">
        {applicationsCount} Applications
      </span>
    </div>
    <div className="mt-6">
      <button
        onClick={() => onView(job.id)}
        className="w-full rounded-md bg-secondary px-4 py-2 text-sm text-white shadow-sm hover:bg-opacity-80"
      >
        View Submissions
      </button>
    </div>
  </div>
);

export default function Dashboard() {
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Auth protection
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push('/login');
      } else {
        await fetchJobs();
      }
    });

    return () => unsub();
  }, []);

  const fetchJobs = async () => {
    try {
      const jobsCollectionRef = collection(db, 'jobPosts');
      const jobsSnapshot = await getDocs(jobsCollectionRef);

      const jobsData = await Promise.all(
        jobsSnapshot.docs.map(async (doc) => {
          const job = { id: doc.id, ...doc.data() };
          const applicationsQuery = query(
            collection(db, 'applications'),
            where('jobId', '==', job.id)
          );
          const applicationsSnapshot = await getDocs(applicationsQuery);
          return { ...job, applications: applicationsSnapshot.size };
        })
      );

      setJobs(jobsData);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = () => router.push('/dashboard/jobs/create');
  const handleViewJob = (jobId) => router.push(`/dashboard/applicants/${jobId}`);
  const handleDetailJob = (jobId) => router.push(`/jobs/${jobId}`);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading job posts...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-accent p-6">
      <div className="mb-8 flex flex-col sm:flex-row justify-between">
        <h1 className="text-4xl font-bold">Job Dashboard</h1>
        <button
          onClick={handleCreateJob}
          className="mt-4 sm:mt-0 rounded-md bg-primary px-6 py-2 text-white shadow-sm hover:bg-secondary"
        >
          Create Job Post
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobs.length > 0 ? (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              applicationsCount={job.applications}
              onView={handleViewJob}
              handleDetails={handleDetailJob}
            />
          ))
        ) : (
          <p className="text-gray-600 col-span-full">
            No job posts available.
          </p>
        )}
      </div>
    </div>
  );
}
