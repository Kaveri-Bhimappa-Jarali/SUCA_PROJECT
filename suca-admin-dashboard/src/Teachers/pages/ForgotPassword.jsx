import { useState } from 'react';
import Navbar from '../components/Navbar';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth, db } from '../firebase';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [status, setStatus] = useState('');

  const handleReset = async (e) => {
    e.preventDefault();
    setStatus('⏳ Sending reset email...');

    try {
      const cleanedEmail = email.trim().toLowerCase();
      const cleanedName = username.trim();

      // Step 1: Send password reset email via Firebase Auth
      await sendPasswordResetEmail(auth, cleanedEmail);
      setStatus('✅ Reset email sent!');

      // Step 2: Get or create the summary document
      const summaryRef = doc(db, 'resetSummary', cleanedEmail);
      const summarySnap = await getDoc(summaryRef);

      let currentCount = 0;
      if (summarySnap.exists()) {
        currentCount = summarySnap.data().resetCount || 0;
      }

      const newCount = currentCount + 1;

      // Step 3: Write to resetSummary collection (1 doc per user)
      await setDoc(summaryRef, {
        email: cleanedEmail,
        name: cleanedName,
        resetCount: newCount,
        lastReset: serverTimestamp(),
      });

      // Step 4: Write to resetLogs collection (many docs per user)
      await addDoc(collection(db, 'resetLogs'), {
        email: cleanedEmail,
        name: cleanedName,
        resetCount: newCount,
        resetAt: serverTimestamp(),
      });

      console.log(`✅ Reset recorded for ${cleanedEmail} (${newCount} times)`);

    } catch (error) {
      console.error('❌ Error during reset:', error);
      setStatus('❌ Error: ' + error.message);
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
        <form
          onSubmit={handleReset}
          className="bg-white p-6 rounded shadow-md w-80"
        >
          <h2 className="text-center text-blue-600 font-bold text-lg mb-4">
            Forgot Password
          </h2>

          <div>
            <label className="block text-xs mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded px-2 py-1 mb-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs mb-1">Username (Full Name)</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border rounded px-2 py-1 mb-4 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white text-xs py-2 rounded"
          >
            Send Reset Email
          </button>

          {status && (
            <p className="mt-4 text-xs text-center text-gray-700 whitespace-pre-line">
              {status}
            </p>
          )}
        </form>
      </div>
    </>
  );
}
