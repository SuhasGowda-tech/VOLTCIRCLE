import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Shield } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { DEMO_ACCOUNTS_META } from '../data/seedData';

export function LoginPage() {
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSignIn = async (userId: string) => {
    setError('');
    setSubmitting(true);
    try {
      await loginDemo(userId);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in to demo account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Login Form Card */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C] tracking-tight">
              Sign In to VoltShare
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              Access your Rider bookings, Charger Owner listings, or Administrator workspace.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.in"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 pr-10 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B192C] hover:bg-[#142B4A] disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600 text-center">
              New to VoltShare?{' '}
              <Link to="/register" className="font-semibold text-[#0B192C] hover:text-[#4D7C0F] underline">
                Create an account
              </Link>
            </p>
          </div>

          {/* Demo Accounts Panel */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-start gap-2.5">
              <Shield className="w-5 h-5 text-[#4D7C0F] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-base font-bold text-[#0B192C]">
                  Local Demonstration Accounts
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Credentials are stored locally with salted SHA-256 hashes. Select a role below for one-click exploration.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {DEMO_ACCOUNTS_META.map((demo) => {
                const roleLabel =
                  demo.roles.length > 1
                    ? 'Rider + Charger Owner'
                    : demo.roles[0] === 'owner'
                    ? 'Charger Owner'
                    : demo.roles[0] === 'admin'
                    ? 'Administrator'
                    : 'EV Rider';

                return (
                  <button
                    key={demo.id}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoSignIn(demo.id)}
                    className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-[#0B192C] hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#0B192C]">
                        {roleLabel}
                      </span>
                      <span className="text-xs font-medium text-[#4D7C0F]">
                        Sign In →
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {demo.fullName} · {demo.city}
                    </p>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">
                      {demo.email} · {demo.demoPassword}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
