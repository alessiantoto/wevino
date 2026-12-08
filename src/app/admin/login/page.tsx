"use client";

import { useState } from 'react';
import { Loader2, ShieldCheck, Mail, Lock, Eye, EyeOff, KeyRound } from 'lucide-react';
import { WeVinoLogo } from '@/components/layout/WeVinoLogo';
import { loginAdmin } from '@/app/actions/admin-auth';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await loginAdmin(email, password);
      if (result?.error) {
        setError(result.error);
        setLoading(false);
        return;
      }

      if (result?.success) {
        // Full navigation clears any cached RSC redirect on /admin and ensures AdminLayout mounts with the sidebar
        window.location.assign('/admin');
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication error.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#190D10] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background Soft Cellar Glows */}
      <div className="absolute top-0 right-0 w-[520px] h-[520px] bg-[#5E1724]/8 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[520px] h-[520px] bg-[#C8A253]/14 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-98 duration-500">
        {/* Header Branding */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="mb-5 group">
            <WeVinoLogo size="lg" className="items-center" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#E6DDD0] text-[#5E1724] text-xs font-bold tracking-wider uppercase mb-2.5 shadow-2xs">
            <KeyRound size={13} className="text-[#C8A253]" />
            <span>Admin Console</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#190D10]">
            Secure Sign In
          </h1>
          <p className="text-xs text-[#66585B] font-medium mt-1.5">
            Restricted access for authorized administrators only
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-[#E6DDD0] rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(25,13,16,0.12)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#5E1724] via-[#C8A253] to-[#5E1724]" />

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-2xl bg-[#5E1724]/6 border border-[#5E1724]/25 text-[#5E1724] text-xs font-bold leading-relaxed animate-in fade-in duration-200">
                {error}
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#190D10]/80 block">
                Administrator Email
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66585B]">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jdeweghe@wevino.be"
                  className="w-full pl-10 pr-4 py-3 bg-[#FAF6F0]/65 hover:bg-[#FAF6F0] focus:bg-white border border-[#E6DDD0] focus:border-[#5E1724] rounded-xl text-xs sm:text-sm font-semibold text-[#190D10] placeholder:text-[#66585B]/60 focus:outline-none focus:ring-2 focus:ring-[#5E1724]/15 transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#190D10]/80 block">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66585B]">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-3 bg-[#FAF6F0]/65 hover:bg-[#FAF6F0] focus:bg-white border border-[#E6DDD0] focus:border-[#5E1724] rounded-xl text-xs sm:text-sm font-semibold text-[#190D10] placeholder:text-[#66585B]/60 focus:outline-none focus:ring-2 focus:ring-[#5E1724]/15 transition-all tracking-wider"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66585B] hover:text-[#5E1724] p-1 rounded-md transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#5E1724] hover:bg-[#3D0E17] active:scale-[0.99] text-[#FAF6F0] border border-[#C8A253]/35 py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#C8A253]" />
                  <span>Verifying credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={18} className="text-[#C8A253]" />
                  <span>Sign In to Console</span>
                </>
              )}
            </button>

            {/* Footer Badge */}
            <div className="pt-3 text-center border-t border-[#E6DDD0]/80">
              <span className="text-[11px] text-[#66585B] font-medium flex items-center justify-center gap-1.5">
                <ShieldCheck size={14} className="text-[#C8A253]" />
                WeVino Protected Management System
              </span>
            </div>
          </form>
        </div>

        <p className="text-center mt-6 text-[11px] text-[#66585B] font-medium tracking-wide">
          WEVINO® · Cellar Management Console · Liedekerke
        </p>
      </div>
    </div>
  );
}
