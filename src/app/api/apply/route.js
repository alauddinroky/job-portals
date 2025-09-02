// This file is located at `app/api/apply/route.js`.
// It handles POST requests and now saves data to Firestore.

import { NextResponse } from 'next/server';
import { db } from '../../../lib/firebase'; // Adjust the path as needed.
import { collection, addDoc } from 'firebase/firestore';

// This function handles POST requests to the /api/apply endpoint.
export async function POST(request) {
  try {
    const data = await request.json();
    const { name, email, coverLetter, resume , jobId} = data;

    if (!db) {
      console.error('Firebase DB is not initialized.');
      return NextResponse.json({ message: 'Database not available.' }, { status: 500 });
    }

    // For local development, we use a simple, hardcoded collection name.
    // In a production environment, you might use a more structured path
    // or an environment variable for the collection name.
    const pathDB = `applicants/${jobId}/applications`
    const applicationsCollection = collection(db, pathDB)
    const payload = {
      jobId,
      name,
      email,
      coverLetter,
      // Storing a base64 string in Firestore is not recommended for large files.
      // For a production app, you would upload the file to Firebase Storage
      // and save only the storage URL here.
      resume,
      timestamp: new Date(),
    };

    // Add the new document to the applications collection.
    const docRef = await addDoc(applicationsCollection, payload);

    console.log('New application added with ID:', docRef.id);

    // Respond with a success message and the new document ID.
    return NextResponse.json({ message: 'Application submitted successfully!', id: docRef.id }, { status: 200 });

  } catch (error) {
    console.error('Error handling application submission:', error);
    return NextResponse.json({ message: 'Failed to submit application.' }, { status: 500 });
  }
}
