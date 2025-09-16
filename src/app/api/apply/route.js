// This file is located at `app/api/apply/route.js`.
// It handles POST requests and now saves data to Firestore.

import { NextResponse } from 'next/server';
import { db } from '../../../lib/firebase'; // Adjust the path as needed.
import { collection, addDoc } from 'firebase/firestore';

// This function handles POST requests to the /api/apply endpoint.
export async function POST(request) {
  try {
    const data = await request.json();
    
    // Extract all fields from the enhanced form
    const {
      jobId,
      jobTitle,
      // Personal Information
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      // Professional Information
      currentCompany,
      currentPosition,
      linkedinProfile,
      portfolioWebsite,
      githubProfile,
      // Education
      highestEducation,
      institution,
      graduationYear,
      // Experience
      yearsOfExperience,
      skills,
      // Additional Information
      coverLetter,
      salaryExpectations,
      noticePeriod,
      referralSource,
      // Documents
      resume,
    } = data;

    if (!db) {
      console.error('Firebase DB is not initialized.');
      return NextResponse.json({ message: 'Database not available.' }, { status: 500 });
    }

    // Use the jobId to create a structured path
    const pathDB = `applicants/${jobId}/applications`;
    const applicationsCollection = collection(db, pathDB);
    
    // Create a comprehensive payload with all the new fields
    const payload = {
      jobId,
      jobTitle,
      
      // Personal Information
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      
      // Professional Information
      currentCompany,
      currentPosition,
      linkedinProfile,
      portfolioWebsite,
      githubProfile,
      
      // Education
      highestEducation,
      institution,
      graduationYear,
      
      // Experience
      yearsOfExperience,
      skills: skills ? skills.split(',').map(skill => skill.trim()) : [],
      
      // Additional Information
      coverLetter,
      salaryExpectations,
      noticePeriod,
      referralSource,
      
      // Documents
      // Storing a base64 string in Firestore is not recommended for large files.
      // For a production app, you would upload the file to Firebase Storage
      // and save only the storage URL here.
      resume,
      
      // Metadata
      timestamp: new Date(),
      status: 'New', // Initial status for the application
    };

    // Add the new document to the applications collection.
    const docRef = await addDoc(applicationsCollection, payload);

    console.log('New application added with ID:', docRef.id);

    // Respond with a success message and the new document ID.
    return NextResponse.json({ 
      message: 'Application submitted successfully!', 
      id: docRef.id 
    }, { status: 200 });

  } catch (error) {
    console.error('Error handling application submission:', error);
    return NextResponse.json({ 
      message: 'Failed to submit application.',
      error: error.message 
    }, { status: 500 });
  }
}