import React, { useState } from 'react';
import axios from 'axios';

const Admin = () => {
  const [email, setEmail] = useState('admin@projectorochi.com');
  const [password, setPassword] = useState('hashedpassword');
  const [token, setToken] = useState(localStorage.getItem('adminToken') || '');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      setToken(res.data.token);
      localStorage.setItem('adminToken', res.data.token);
    } catch (error) { console.error(error); }
  };

  if (!token) {
    return (
      <form onSubmit={handleLogin} className="max-w-md mx-auto mt-20 space-y-4">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border p-2" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border p-2" />
        <button type="submit" className="w-full bg-black text-white p-2">Login</button>
      </form>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      <button onClick={() => { setToken(''); localStorage.removeItem('adminToken'); }} className="border border-black text-black px-4 py-2">Logout</button>
    </div>
  );
};

export default Admin;
