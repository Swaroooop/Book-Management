'use client';
import { useState } from 'react';
import { authAPI } from '../lib/api';
import { useRouter } from 'next/navigation';

export default function AuthForm({ mode = 'login' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState(null);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (mode === 'register') {
        const res = await authAPI.register({ username, email, password });
        if (res.token) {
          localStorage.setItem('auth_token', res.token);
          router.push('/');
        }
      } else {
        const res = await authAPI.login({ email, password });
        if (res.token) {
          localStorage.setItem('auth_token', res.token);
          router.push('/');
        }
      }
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message || 'Authentication failed';
      const details = err.response?.data?.error?.details;
      if (details && Array.isArray(details) && details.length > 0) {
        setError(`${msg}: ${details.map(d=>d.msg).join('; ')}`);
      } else {
        setError(msg);
      }
    }
  };

  // Styles approximate the attached mock using Tailwind + DaisyUI classes
  // Neumorphic light theme design
  const bg = 'bg-gray-100';
  const cardBg = 'bg-[#edf0f3]';
  const inputBg = 'bg-[#eef1f4]';
  const inset = 'shadow-inner shadow-white/70';

  return (
    <div className={`min-h-screen flex items-center justify-center ${bg} p-6`}>
      <div className="w-full flex items-center justify-center">
        <div style={{width: '300px', height: '200px'}} className={`rounded-xl p-4 ${cardBg} shadow-neu flex flex-col justify-center`}> 
          <h2 className="text-2xl font-semibold text-center mb-6">{mode === 'register' ? 'Signup' : 'Login'}</h2>
          {error && <div className="text-red-600 mb-4 text-center">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <input value={username} onChange={(e)=>setUsername(e.target.value)} placeholder="Full name" className={`w-full rounded-full p-2 ${inputBg} ${inset} border-none text-xs`} />
            )}
            <input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email or Phone" className={`w-full rounded-full p-2 ${inputBg} ${inset} border-none text-xs`} />
            <input value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Password" type="password" className={`w-full rounded-full p-2 ${inputBg} ${inset} border-none text-xs`} />
            <button type="submit" className="mt-2 w-full rounded-full py-2 bg-[#f4f7fb] shadow-neu-btn font-semibold text-sm">{mode === 'register' ? 'Signup' : 'Sign in'}</button>
            <div className="text-center text-xs text-gray-600 pt-2">{mode === 'register' ? (<span>Already a member? <a href="/login" className="text-blue-600">Login</a></span>) : (<span>Not a member? <a href="/register" className="text-blue-600">signup now</a></span>)}</div>
          </form>
        </div>
      </div>
      <style jsx>{`
        .shadow-neu {
          box-shadow: 8px 8px 16px rgba(174,179,191,0.6), -8px -8px 16px rgba(255,255,255,0.9);
        }
        .shadow-neu-btn {
          box-shadow: inset 6px 6px 12px rgba(174,179,191,0.45), inset -6px -6px 12px rgba(255,255,255,0.8);
        }
      `}</style>
    </div>
  );
}
