// This component should be located in `app/dashboard/jobs/[jobId]/page.jsx`.
// It is a client component to allow for user interaction.
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

// Mock data to simulate fetching job details and submissions from an API.
// In a real application, you would use a dynamic route parameter (jobId)
// to fetch the specific data.
const mockJob = {
  id: '1',
  title: 'Senior Software Engineer',
};

const mockSubmissions = [
  { id: 'app1', name: 'Alice Johnson', status: 'Pending Review', date: '2025-07-29' },
  { id: 'app2', name: 'Bob Williams', status: 'Reviewed', date: '2025-07-28' },
  { id: 'app3', name: 'Charlie Davis', status: 'Interviewing', date: '2025-07-27' },
  { id: 'app4', name: 'Diana Evans', status: 'Pending Review', date: '2025-07-26' },
];

const JobSubmissionsPage = () => {
  const router = useRouter();

  const handleViewApplicant = (applicantId) => {
    // In a real application, this would navigate to the applicant's profile page.
    console.log(`Viewing applicant: ${applicantId}`);
    alert(`Navigating to profile for applicant ID: ${applicantId}`);
    router.push(`/dashboard/applicants/${applicantId}`);
  };

  return (
    <div className="min-h-screen bg-accent p-6 sm:p-8">
      {/* Back button and page title */}
      <div className="mb-8 flex items-center">
        <button
          onClick={() => router.push('/dashboard')}
          className="mr-4 rounded-full bg-white p-2 text-textPrimary shadow-sm hover:bg-gray-100 transition-colors duration-200"
        >
          {/* Using a simple SVG for the back arrow icon */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="text-3xl font-bold text-textPrimary">
          Submissions for "{mockJob.title}"
        </h1>
      </div>

      {/* Submissions card container */}
      <div className="w-full mx-auto rounded-xl bg-white p-6 shadow-2xl sm:p-8">
        <h2 className="text-xl font-semibold text-textPrimary mb-4">Applicant List</h2>
        
        {/* Responsive table for submissions */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applicant Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted On
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-border">
              {mockSubmissions.map(applicant => (
                <tr key={applicant.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-textPrimary">
                    {applicant.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <span
                      className={`inline-flex px-2 py-1 leading-5 font-semibold rounded-full text-xs
                        ${applicant.status === 'Reviewed' ? 'bg-secondary text-white' :
                        applicant.status === 'Interviewing' ? 'bg-primary text-white' :
                        'bg-gray-200 text-textPrimary'
                      }`}
                    >
                      {applicant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {applicant.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleViewApplicant(applicant.id)}
                      className="text-primary hover:text-secondary transition-colors duration-200"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default JobSubmissionsPage;
