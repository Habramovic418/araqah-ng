import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, authModalMode, setAuthModalMode, login, register } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const isLogin = authModalMode === 'login';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isLogin) {
        const user = await login(email, password);
        showToast(`Welcome back, ${user.name.split(' ')[0]}.`);
      } else {
        const user = await register({ name, email, phone, password });
        showToast(`Welcome to araqah.ng, ${user.name.split(' ')[0]}.`);
      }
      setAuthModalOpen(false);
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setAuthModalMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#171513]/55 backdrop-blur-[2px]"
        onClick={() => setAuthModalOpen(false)}
      />
      <div className="relative w-full max-w-md bg-[#FAF8F4] border border-[#E3DBCE] shadow-2xl p-8 animate-scale-in">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-5 right-5 text-[#6F665B] hover:text-[#171513]"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-7">
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#A07D4F] mb-2">araqah.ng</p>
          <h2 className="font-serif text-3xl text-[#171513]">
            {isLogin ? 'Welcome Back' : 'Create Your Account'}
          </h2>
          <p className="text-xs text-[#7D7367] mt-1.5">
            {isLogin
              ? 'Access saved addresses, order history, and your private wishlist.'
              : 'Enjoy seamless checkout and early access to seasonal drops.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Zainab Bello"
                className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm focus:border-[#171513] outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm focus:border-[#171513] outline-none"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Phone (WhatsApp)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 803 000 0000"
                className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm focus:border-[#171513] outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm focus:border-[#171513] outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 bg-[#171513] text-[#FAF8F4] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-[#6F665B]">
          {isLogin ? (
            <>
              New to araqah.ng?{' '}
              <button
                type="button"
                onClick={() => { setAuthModalMode('register'); setError(''); }}
                className="text-[#171513] font-medium underline underline-offset-4 hover:text-[#A07D4F]"
              >
                Create account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => { setAuthModalMode('login'); setError(''); }}
                className="text-[#171513] font-medium underline underline-offset-4 hover:text-[#A07D4F]"
              >
                Sign in
              </button>
            </>
          )}
        </div>

        {/* Quick demo credential buttons */}
        <div className="mt-6 pt-5 border-t border-[#EAE2D5]">
          <p className="text-[10px] tracking-[0.14em] uppercase text-[#8A7E70] text-center mb-2.5">
            Demo Accounts (Quick Fill)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('zainab@example.com', 'Customer123!')}
              className="py-2 px-2 text-[11px] border border-[#DDD4C6] hover:border-[#171513] text-[#3A342E] transition-colors"
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@araqah.ng', 'Admin1234!')}
              className="py-2 px-2 text-[11px] border border-[#D8CBB8] bg-[#F2EDE4] hover:border-[#171513] text-[#5C4426] font-medium transition-colors"
            >
              Admin Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
