import React, { useState } from 'react';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';
import { NotesProvider } from './context/NotesContext';
import AuthPage from './components/auth/AuthPage';
import Sidebar from './components/dashboard/Sidebar';
import NoteEditor from './components/dashboard/NoteEditor';

const toastOptions = {
  duration: 3200,
  style: {
    background: '#0f172a',
    color: '#f1f5f9',
    border: '1px solid rgb(51 65 85 / 0.5)',
    borderRadius: '12px',
    fontSize: '13px',
    fontWeight: '600',
    boxShadow: '0 10px 40px -10px rgb(0 0 0 / 0.45)',
  },
  success: {
    iconTheme: { primary: '#34d399', secondary: '#0f172a' },
  },
  error: {
    iconTheme: { primary: '#f87171', secondary: '#0f172a' },
  },
};

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isSignup, setIsSignup] = useState(false);

  const apiBase =
    import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'https://notesvault-backend-vep1.onrender.com';

  const handleAuth = async (email, password, name, signup) => {
    try {
      const url = `${apiBase}/api/auth/${signup ? 'register' : 'login'}`;
      const res = await axios.post(url, { email, password, name });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      toast.success(`Signed in as ${res.data.user.name}`);
    } catch (err) {
      const msg = err.response?.data?.msg || 'Authentication failed';
      toast.error(msg);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    toast.success('Signed out');
  };

  return (
    <div className="font-sans antialiased">
      <Toaster position="top-right" toastOptions={toastOptions} />
      {!user ? (
        <AuthPage isSignup={isSignup} setIsSignup={setIsSignup} onAuth={handleAuth} />
      ) : (
        <NotesProvider>
          <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-slate-100 md:flex-row">
            <Sidebar user={user} onLogout={handleLogout} />
            <NoteEditor />
          </div>
        </NotesProvider>
      )}
    </div>
  );
}

export default App;
