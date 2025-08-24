'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase'; 
const PublicApplicationForm = () => {
  const { jobid } = useParams(); // Grab the [jobId] from the route
  const [job, setJob] = useState(null);
  const [loadingJob, setLoadingJob] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    coverLetter: '',
    resume: null,
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resumeName, setResumeName] = useState('No file selected');

  // Fetch job data from Firestore
  useEffect(() => {
    const fetchJob = async () => {
      try {
        console.log('first')
        const jobRef = doc(db, 'jobPosts', jobid);
        const jobSnap = await getDoc(jobRef);

        if (jobSnap.exists()) {
          setJob({ id: jobSnap.id, ...jobSnap.data() });
        } else {
          console.error('Job not found');
        }
      } catch (error) {
        console.error('Error fetching job:', error);
      } finally {
        setLoadingJob(false);
      }
    };

    if (jobid) {
      fetchJob();
    }
  }, [jobid]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please upload a PDF file.');
        setResumeName('No file selected');
        return;
      }
      setFormData(prev => ({ ...prev, resume: file }));
      setResumeName(file.name);
    } else {
      setFormData(prev => ({ ...prev, resume: null }));
      setResumeName('No file selected');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setIsError(false);

    if (!formData.resume) {
      alert('Please upload your resume');
      setIsLoading(false);
      return;
    }

    const fileReader = new FileReader();
    fileReader.onloadend = async () => {
      const base64String = fileReader.result.split(',')[1];

      const payload = {
        jobId: jobid,
        name: formData.name,
        email: formData.email,
        coverLetter: formData.coverLetter,
        resume: base64String,
        appliedAt: new Date(),
      };

      try {
        const response = await fetch('/api/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setIsSubmitted(true);
        } else {
          setIsError(true);
        }
      } catch (error) {
        console.error('Failed to submit form:', error);
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    };
    fileReader.readAsDataURL(formData.resume);
  };

  if (loadingJob) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading job...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Job not found</p>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-accent p-6">
        <div className="w-full max-w-xl rounded-xl bg-white p-8 shadow-2xl text-center">
          <h1 className="mt-4 text-3xl font-bold text-textPrimary">
            Application Submitted!
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Thank you for applying for {job.title}. We will review your application shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-accent p-6">
      <div className="w-full max-w-xl rounded-xl bg-white p-8 shadow-2xl sm:p-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-textPrimary">
            Apply for {job.title}
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            {job.location} • {job.salary}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {isError && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
              <p className="font-bold">Error</p>
              <p>Something went wrong with your submission. Please try again.</p>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-textPrimary mb-1">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border border-border bg-white px-3 py-2 text-textPrimary shadow-sm focus:border-secondary focus:ring-secondary sm:text-sm"
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-textPrimary mb-1">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border border-border bg-white px-3 py-2 text-textPrimary shadow-sm focus:border-secondary focus:ring-secondary sm:text-sm"
            />
          </div>

          {/* Cover Letter */}
          <div>
            <label htmlFor="coverLetter" className="block text-sm font-medium text-textPrimary mb-1">
              Cover Letter (Optional)
            </label>
            <textarea
              id="coverLetter"
              name="coverLetter"
              rows="4"
              value={formData.coverLetter}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-border bg-white px-3 py-2 text-textPrimary shadow-sm focus:border-secondary focus:ring-secondary sm:text-sm"
            />
          </div>

          {/* Resume */}
          <div>
            <label className="block text-sm font-medium text-textPrimary mb-1">
              Resume/CV (PDF only)
            </label>
            <input
              id="resume-upload"
              type="file"
              name="resume"
              accept=".pdf"
              onChange={handleFileChange}
              required
              className="block w-full text-sm text-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">{resumeName}</p>
          </div>

          {/* Submit */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={`flex w-full justify-center rounded-md px-4 py-2 text-sm font-medium text-white shadow-sm
                ${isLoading ? 'bg-primary cursor-not-allowed opacity-70' : 'bg-primary hover:bg-secondary'}`}
            >
              {isLoading ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PublicApplicationForm;
