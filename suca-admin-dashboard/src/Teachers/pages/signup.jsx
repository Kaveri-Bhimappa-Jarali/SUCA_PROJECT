import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import axios from 'axios';

const roleFields = {
  Student: ['enrollmentId', 'grade', 'section'],
  Teacher: ['employeeId', 'department'],
};

export default function Signup() {
  const [role, setRole] = useState('Student');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [extra, setExtra] = useState({});
  const navigate = useNavigate();

  const syncUserToBackend = async () => {
    if (!auth.currentUser) return;
    const token = await auth.currentUser.getIdToken();
    try {
      const res = await axios.post('http://localhost:8000/api/teacher/sync-user', {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("User sync response:", res.data);
    } catch (err) {
      console.error("Error syncing user:", err);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const cleanedEmail = form.email.toLowerCase().trim();

      const userCred = await createUserWithEmailAndPassword(auth, cleanedEmail, form.password);
      const uid = userCred.user.uid;

      await setDoc(doc(db, 'users', uid), {
        name: form.name.trim(),
        email: cleanedEmail,
        role: role,
        ...extra,
        createdAt: serverTimestamp(),
        resetCount: 0,
      });

      await syncUserToBackend();

      navigate('/login');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
        <form onSubmit={handleSignup} className="bg-white p-8 rounded shadow-md w-full max-w-md space-y-4">
          <h2 className="text-center text-blue-600 font-bold text-lg">Create an Account</h2>

          <div>
            <label className="block text-xs text-gray-700 mb-1">Role</label>
            <select
              value={role}
              onChange={e => {
                setRole(e.target.value);
                setExtra({});
              }}
              className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
            </select>
          </div>

          {['Name', 'Email', 'Password'].map((field, i) => (
            <div key={i}>
              <label className="block text-xs text-gray-700 mb-1">{field}</label>
              <input
                type={field === 'Email' ? 'email' : field === 'Password' ? 'password' : 'text'}
                required
                value={form[field.toLowerCase()]}
                onChange={e => setForm({ ...form, [field.toLowerCase()]: e.target.value })}
                className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          ))}

          {roleFields[role].map((field, i) => (
            <div key={i}>
              <label className="block text-xs text-gray-700 mb-1">{field}</label>
              <input
                type="text"
                required
                value={extra[field] || ''}
                onChange={e => setExtra({ ...extra, [field]: e.target.value })}
                className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          ))}

          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">Sign Up</button>
        </form>
      </div>
    </>
  );
}
