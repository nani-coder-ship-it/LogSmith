import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Activity } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const Login = () => {
  const navigate = useNavigate();
  const [authStatus, setAuthStatus] = useState('idle');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    setAuthStatus('loading');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', data);
      localStorage.setItem('token', response.data.token);
      setAuthStatus('success');
      setTimeout(() => navigate('/dashboard'), 800);
    } catch (error) {
      setAuthStatus('idle');
      alert(error.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#07090E] font-['Inter'] overflow-hidden">
      {/* Background Elements */}
      <div className="glow-orb glow-orb-1"></div>
      <div className="glow-orb glow-orb-2"></div>
      <div className="grid-bg"></div>
      <div className="scanlines"></div>

      {/* Login Card */}
      <div className="glowing-border-card p-12 w-full max-w-[440px] z-20 animate-[formFadeIn_0.8s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 translate-y-5">
        <div className="text-center mb-10">
          <div className="font-['Fira_Code'] text-[28px] font-semibold text-white flex items-center justify-center gap-3 tracking-tight">
            <span className="text-[#00FF9D] drop-shadow-[0_0_10px_rgba(0,255,157,0.4)] animate-[pulseIcon_2s_infinite]">∿</span> LogSmith
          </div>
          <div className="text-[#94A3B8] text-[14px] mt-2 tracking-wide">Monitor smarter. Ship faster.</div>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="input-group">
            <input
              {...register('email')}
              type="email"
              id="email"
              placeholder=" "
              className={`w-full p-4 bg-[rgba(0,0,0,0.4)] border ${errors.email ? 'border-red-500' : 'border-[rgba(255,255,255,0.08)]'} rounded-xl text-white text-[15px] font-['Inter'] transition-all duration-300 outline-none focus:border-[#00FF9D] focus:shadow-[0_0_0_3px_rgba(0,255,157,0.1)]`}
              autoComplete="off"
            />
            <label htmlFor="email" className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] text-[15px] transition-all duration-300 pointer-events-none">Email address</label>
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>
          
          <div className="input-group">
            <input
              {...register('password')}
              type="password"
              id="password"
              placeholder=" "
              className={`w-full p-4 bg-[rgba(0,0,0,0.4)] border ${errors.password ? 'border-red-500' : 'border-[rgba(255,255,255,0.08)]'} rounded-xl text-white text-[15px] font-['Inter'] transition-all duration-300 outline-none focus:border-[#00FF9D] focus:shadow-[0_0_0_3px_rgba(0,255,157,0.1)]`}
              autoComplete="off"
            />
            <label htmlFor="password" className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] text-[15px] transition-all duration-300 pointer-events-none">Password</label>
            {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
          </div>

          <Link to="#" className="block text-right text-[#94A3B8] no-underline text-[13px] -mt-3 mb-6 transition-colors duration-200 hover:text-[#00FF9D]">
            Forgot password?
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full p-3.5 rounded-xl text-[16px] font-semibold font-['Inter'] cursor-pointer transition-all duration-300 relative overflow-hidden flex items-center justify-center gap-2 border ${
              authStatus === 'success' 
                ? 'bg-[#00FF9D] text-[#07090E] border-[#00FF9D] shadow-[0_0_20px_rgba(0,255,157,0.4)]' 
                : 'bg-transparent text-[#00FF9D] border-[#00FF9D] hover:bg-[#00FF9D] hover:text-[#07090E] hover:shadow-[0_0_20px_rgba(0,255,157,0.4)] hover:-translate-y-[1px] active:translate-y-[1px]'
            } disabled:opacity-50`}
          >
            <div className="absolute inset-0 w-full h-full bg-[#00FF9D] opacity-10 transition-opacity duration-300"></div>
            <span className="z-10">{authStatus === 'loading' ? 'Authenticating...' : authStatus === 'success' ? 'Access Granted' : 'Sign in'}</span>
            {authStatus === 'success' && (
              <svg className="z-10" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            )}
          </button>
        </form>

        <div className="text-center mt-8 text-[14px] text-[#94A3B8]">
          New to LogSmith?{' '}
          <Link to="/register" className="text-[#E2E8F0] no-underline font-medium transition-colors duration-200 relative hover:text-[#00E5FF] group">
            Create a new account
            <span className="absolute -bottom-0.5 left-0 w-full h-[1px] bg-[#00E5FF] scale-x-0 origin-right transition-transform duration-300 group-hover:scale-x-100 group-hover:origin-left"></span>
          </Link>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes formFadeIn {
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseIcon {
          0%, 100% { opacity: 1; text-shadow: 0 0 10px rgba(0,255,157,0.4); }
          50% { opacity: 0.6; text-shadow: 0 0 20px rgba(0,255,157,0.4); }
        }
      `}} />
    </div>
  );
};

export default Login;
