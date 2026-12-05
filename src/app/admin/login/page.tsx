"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck, Mail, Lock, Eye, EyeOff, KeyRound } from 'lucide-react';
import Image from 'next/image';
import { createClient } from '@/utils/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('office@primeratop.ro');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Te rugăm să introduci emailul și parola.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password,
      });

      if (authError) {
        if (authError.message.includes('Invalid login credentials')) {
          throw new Error('Emailul sau parola introdusă este incorectă.');
        }
        throw authError;
      }

      if (data?.session) {
        setTimeout(() => {
          router.push('/admin');
          router.refresh();
        }, 500);
      }
    } catch (err: any) {
      setError(err.message || 'Eroare la autentificare.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background Soft Luxury Glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#4A5D23]/5 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#C9A875]/8 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-98 duration-500">
        
        {/* Header Branding */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="relative mb-5 group">
            <div className="w-22 h-22 rounded-full bg-white shadow-xl border border-slate-200/90 flex items-center justify-center p-2.5 group-hover:scale-105 transition-transform duration-300">
              <Image
                src="/images/logo_nou.png"
                alt="Primera Top"
                width={88}
                height={88}
                priority
                className="w-full h-full object-contain"
              />
            </div>
            <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[#4A5D23]/25 via-[#C9A875]/35 to-[#4A5D23]/25 blur-sm -z-10 group-hover:blur-md transition-all" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-[#4A5D23] text-xs font-black tracking-wider uppercase mb-2.5 shadow-2xs">
            <KeyRound size={13} />
            <span>Panou Administrator</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Autentificare Securizată
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Acces rezervat exclusiv administratorului autorizat
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#4A5D23] via-[#C9A875] to-[#4A5D23]" />

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200/80 text-red-700 text-xs font-bold leading-relaxed animate-in fade-in duration-200">
                ⚠️ {error}
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                Email Administrator
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="office@primeratop.ro"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#4A5D23] rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]/15 transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                  Parolă de Acces
                </label>
              </div>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-3 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#4A5D23] rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]/15 transition-all tracking-wider"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded-md transition-colors cursor-pointer"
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
              className="w-full bg-[#4A5D23] hover:bg-[#3d4d1d] active:scale-[0.99] text-white py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm tracking-wide transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Se verifică datele...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={18} />
                  <span>Autentificare în Panou</span>
                </>
              )}
            </button>

            {/* Footer Badge */}
            <div className="pt-2 text-center border-t border-slate-100">
              <span className="text-[11px] text-slate-400 font-medium flex items-center justify-center gap-1.5">
                <ShieldCheck size={14} className="text-[#4A5D23]" />
                Sistem securizat Primera Top Management
              </span>
            </div>
          </form>
        </div>

        <p className="text-center mt-6 text-[11px] text-slate-400 font-medium">
          PRIMERA TOP® • Management Center v2.5
        </p>
      </div>
    </div>
  );
}

