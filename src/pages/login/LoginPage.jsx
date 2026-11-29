import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Building2,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  ShoppingBag,
  Boxes,
  Calculator
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, roles } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Quick Login Handler for Mockup testing
  const handleQuickLogin = (roleItem) => {
    login(roleItem.username, roleItem.password, roleItem.role);
    const from = location.state?.from?.pathname || '/';
    navigate(from, { replace: true });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('กรุณากรอก Username');
      return;
    }

    if (!password.trim()) {
      setError('กรุณากรอก Password');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const result = login(username, password);
      setIsLoading(false);

      if (result.success) {
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      } else {
        setError(result.message || 'Username หรือ Password ไม่ถูกต้อง');
      }
    }, 400);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <ShieldCheck className="w-4 h-4 text-blue-600" />;
      case 'sales':
        return <ShoppingBag className="w-4 h-4 text-emerald-600" />;
      case 'warehouse':
        return <Boxes className="w-4 h-4 text-amber-600" />;
      case 'accounting':
        return <Calculator className="w-4 h-4 text-purple-600" />;
      default:
        return <User className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md">
        {/* Login Box */}
        <div className="bg-white rounded-3xl shadow-2xl p-7 sm:p-9 border border-slate-100">
          
          {/* Logo & Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-lg shadow-blue-500/25 mb-3">
              <Building2 className="w-7 h-7" />
            </div>
            <div className="text-xl font-bold tracking-tight text-slate-900 leading-tight">
              Charoensup
            </div>
            <div className="text-[11px] font-semibold tracking-wider text-blue-600 uppercase mb-4">
              Wealth Manager
            </div>

            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">เข้าสู่ระบบ</h1>
            <p className="text-xs text-slate-500 mt-1">
              เข้าใช้งานระบบบริหารจัดการข้อมูล
            </p>
          </div>

          {/* ========================================================================= */}
          {/* MOCKUP ONLY: Option เลือกเข้า Role ต่างๆ ได้ทันที (ลบออกได้ตอนทำเว็บจริง) */}
          {/* ========================================================================= */}
          <div className="mb-6 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                เลือกเข้า Role ต่างๆ (Mockup)
              </span>
              <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-semibold">
                Mockup Only
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {roles.map((r, idx) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => handleQuickLogin(r)}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-xs transition text-left cursor-pointer group"
                  title={`คลิกเพื่อเข้าสู่ระบบในฐานะ ${r.roleName}`}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      {getRoleIcon(r.role)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition truncate">
                        {idx + 1}. {r.roleName.split(' ')[0]}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {r.role}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <div className="text-[10px] text-slate-400 text-center mt-2">
              *คลิกปุ่มด้านบนเพื่อเข้าสู่ระบบตามบทบาทได้ทันที
            </div>
          </div>
          {/* ========================================================================= */}

          {/* Divider */}
          <div className="relative mb-5 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <span className="relative bg-white px-3 text-[11px] text-slate-400">
              หรือเข้าสู่ระบบด้วย Username & Password
            </span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Username <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="กรอกชื่อผู้ใช้ (เช่น admin, sales)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่าน"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-sm shadow-md shadow-blue-600/25 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-70"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>เข้าสู่ระบบ</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
