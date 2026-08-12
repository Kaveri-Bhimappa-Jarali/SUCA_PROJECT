import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import axios from 'axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('Student');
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

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const cleanedEmail = email.toLowerCase().trim();
      const userCred = await signInWithEmailAndPassword(auth, cleanedEmail, password);
      const uid = userCred.user.uid;

      const userDocRef = doc(db, 'users', uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        alert('⚠️ User profile not found in Firestore.');
        return;
      }

      const userData = userDoc.data();
      const actualRole = userData.role;

      if (actualRole !== selectedRole) {
        alert(`❌ Role mismatch: You selected "${selectedRole}", but your account role is "${actualRole}".`);
        return;
      }

      await syncUserToBackend();

      localStorage.setItem('userEmail', userData.email);
      localStorage.setItem('userRole', userData.role);

      if (actualRole === 'Teacher') navigate('/teacher-dashboard');
      else if (actualRole === 'Student') navigate('/student-dashboard');
      else if (actualRole === 'Admin') navigate('/admin-dashboard');
      else alert('❌ Unknown role. Please contact admin.');
    } catch (err) {
      console.error("Login error:", err);
      alert('🚫 Login failed: ' + err.message);
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen flex items-center justify-center px-4">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded shadow-md w-full max-w-md space-y-4">
          <h2 className="text-center text-blue-600 font-bold text-lg">Login to SUCA</h2>

          <div>
            <label className="block text-sm text-gray-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded text-sm bg-blue-50 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded text-sm bg-blue-50 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700">Role</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3 py-2 border rounded text-sm focus:outline-none"
            >
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition">
            Login
          </button>

          <div className="flex justify-between text-sm mt-2">
            <Link to="/signup" className="text-blue-600 hover:underline">Sign up</Link>
            <Link to="/forgotpassword" className="text-blue-600 hover:underline">Forgot password?</Link>
          </div>
        </form>
      </div>
    </>
  );
}
