import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Shield, User, Mail, Lock, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export const LoginPage: React.FC = () => {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'otp'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Set base API URL
  const API_URL = 'http://localhost:5000/api';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      const { token, user } = res.data;

      // Handle 2FA or directly login
      if (user.twoFAEnabled) {
        setMode('otp');
      } else {
        login(token, user);
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Make sure your server is online.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/auth/signup`, { name, email, password });
      const { token, user } = res.data;
      login(token, user);
      setSuccessMsg('Account created successfully!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post(`${API_URL}/auth/verify-otp`, { otp });
      // Authenticate login with details (OTP verified successfully)
      // Since it is 2FA fallback, we can redirect or bypass
      setSuccessMsg('Verification successful!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('Reset code has been sent to your email.');
    setTimeout(() => {
      setMode('login');
      setSuccessMsg('');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 relative flex items-center justify-center overflow-hidden">
      {/* Background Matrix Grid Lines */}
      <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none z-0" />
      
      {/* Ambient glowing radial effects */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-cyber-cyan/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-cyber-purple/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Main Glassmorphic Panel Container */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md p-8 glass-panel rounded-xl border border-cyber-cyan/25 shadow-2xl relative z-10 mx-4"
      >
        {/* Cyber corners */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyber-cyan pointer-events-none" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyber-cyan pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyber-cyan pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyber-cyan pointer-events-none" />

        {/* Logo and Brand Heading */}
        <div className="flex flex-col items-center mb-6">
          <Shield className="w-12 h-12 text-cyber-cyan animate-pulse mb-2" />
          <h1 className="font-heading text-2xl font-bold tracking-widest bg-gradient-to-r from-cyber-cyan to-cyber-purple bg-clip-text text-transparent">
            SENTINEL AI
          </h1>
          <p className="text-xs text-slate-400 font-sans tracking-wide uppercase mt-1">Digital Threat Defense Portal</p>
        </div>

        {/* Dynamic Mode Forms */}
        <AnimatePresence mode="wait">
          {mode === 'login' && (
            <motion.form 
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleLogin}
              className="space-y-4 font-sans"
            >
              <h2 className="text-center font-heading text-lg font-bold text-slate-200 uppercase tracking-widest mb-2">Welcome Back</h2>
              
              {/* Fields */}
              <div className="space-y-3">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-slate-900/80 border border-cyber-border rounded-md py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-slate-900/80 border border-cyber-border rounded-md py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan"
                  />
                </div>
              </div>

              {/* Reset Password Button */}
              <div className="flex justify-between items-center text-xs">
                <span onClick={() => setMode('forgot')} className="text-cyber-cyan cursor-pointer hover:underline">Forgot password?</span>
                <span onClick={() => setMode('signup')} className="text-cyber-purple cursor-pointer hover:underline">Create an account</span>
              </div>

              {error && <p className="text-xs text-cyber-danger text-center bg-cyber-danger/10 py-1.5 px-3 rounded border border-cyber-danger/30">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 active:scale-95 text-sm font-bold rounded-md text-cyber-bg transition-all uppercase tracking-widest shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              >
                {loading ? 'Authorizing...' : 'Log In'}
              </button>
            </motion.form>
          )}

          {mode === 'signup' && (
            <motion.form 
              key="signup"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleSignup}
              className="space-y-4 font-sans"
            >
              <h2 className="text-center font-heading text-lg font-bold text-slate-200 uppercase tracking-widest mb-2">Create Security Account</h2>

              <div className="space-y-3">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-slate-900/80 border border-cyber-border rounded-md py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan"
                  />
                </div>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-slate-900/80 border border-cyber-border rounded-md py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-slate-900/80 border border-cyber-border rounded-md py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan"
                  />
                </div>
              </div>

              <div className="text-xs text-center">
                <span onClick={() => setMode('login')} className="text-cyber-cyan cursor-pointer hover:underline">Already have an account? Sign In</span>
              </div>

              {error && <p className="text-xs text-cyber-danger text-center bg-cyber-danger/10 py-1.5 px-3 rounded border border-cyber-danger/30">{error}</p>}
              {successMsg && <p className="text-xs text-cyber-success text-center bg-cyber-success/10 py-1.5 px-3 rounded border border-cyber-success/30 flex items-center justify-center gap-2"><CheckCircle className="w-4 h-4" /> {successMsg}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 active:scale-95 text-sm font-bold rounded-md text-cyber-bg transition-all uppercase tracking-widest shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              >
                {loading ? 'Initializing Core...' : 'Sign Up'}
              </button>
            </motion.form>
          )}

          {mode === 'forgot' && (
            <motion.form 
              key="forgot"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleForgotPassword}
              className="space-y-4 font-sans"
            >
              <h2 className="text-center font-heading text-lg font-bold text-slate-200 uppercase tracking-widest mb-2">Recover Credentials</h2>
              <p className="text-xs text-slate-400 text-center leading-relaxed">Enter your registered email address below, and we will transmit a vishing/phishing bypass recovery key code.</p>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="Registered Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-slate-900/80 border border-cyber-border rounded-md py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan"
                />
              </div>

              <div className="text-xs text-center">
                <span onClick={() => setMode('login')} className="text-cyber-cyan cursor-pointer hover:underline">Cancel and Sign In</span>
              </div>

              {successMsg && <p className="text-xs text-cyber-success text-center bg-cyber-success/10 py-1.5 px-3 rounded border border-cyber-success/30 flex items-center justify-center gap-2"><CheckCircle className="w-4 h-4" /> {successMsg}</p>}

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 text-sm font-bold rounded-md text-cyber-bg transition-all uppercase tracking-widest shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              >
                Send Reset Link
              </button>
            </motion.form>
          )}

          {mode === 'otp' && (
            <motion.form 
              key="otp"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleOtpVerify}
              className="space-y-4 font-sans"
            >
              <h2 className="text-center font-heading text-lg font-bold text-slate-200 uppercase tracking-widest mb-2">2FA Security OTP</h2>
              <p className="text-xs text-slate-400 text-center leading-relaxed">Two-Factor Authentication is enabled on this profile. Input the security token to bypass gateway shields.</p>
              <p className="text-xs text-cyber-warning text-center font-semibold">Demo Code: <span className="font-mono text-sm underline text-glow-purple">123456</span></p>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter 6-Digit Token"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  className="w-full bg-slate-900/80 border border-cyber-border rounded-md py-3 text-center text-lg font-mono tracking-[1em] text-slate-100 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan pl-[1em]"
                />
              </div>

              <div className="text-xs text-center">
                <span onClick={() => setMode('login')} className="text-cyber-cyan cursor-pointer hover:underline">Return to Log In</span>
              </div>

              {error && <p className="text-xs text-cyber-danger text-center bg-cyber-danger/10 py-1.5 px-3 rounded border border-cyber-danger/30">{error}</p>}
              {successMsg && <p className="text-xs text-cyber-success text-center bg-cyber-success/10 py-1.5 px-3 rounded border border-cyber-success/30 flex items-center justify-center gap-2"><CheckCircle className="w-4 h-4" /> {successMsg}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 text-sm font-bold rounded-md text-cyber-bg transition-all uppercase tracking-widest shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              >
                {loading ? 'Verifying Gateway...' : 'Verify Identity'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default LoginPage;
