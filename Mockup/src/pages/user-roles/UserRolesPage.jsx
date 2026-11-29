import React from 'react';
import {
  ShieldCheck,
  ShoppingBag,
  Boxes,
  Calculator,
  CheckCircle2,
  Users,
  Key,
  UserCheck,
  BadgeCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function UserRolesPage() {
  const { roles, currentUser } = useAuth();

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <ShieldCheck className="w-6 h-6 text-blue-600" />;
      case 'sales':
        return <ShoppingBag className="w-6 h-6 text-emerald-600" />;
      case 'warehouse':
        return <Boxes className="w-6 h-6 text-amber-600" />;
      case 'accounting':
        return <Calculator className="w-6 h-6 text-purple-600" />;
      default:
        return <Users className="w-6 h-6 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">สิทธิ์ผู้ใช้บัญชี</h1>
          <p className="text-sm text-slate-500 mt-1">
            กำหนดและตรวจสอบสิทธิ์การเข้าถึงระบบตามบทบาทหน้าที่ทั้ง 4 แผนก
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-medium">
          <BadgeCheck className="w-4 h-4 text-blue-600" />
          <span>บทบาทปัจจุบันของคุณ: <strong>{currentUser?.roleName}</strong></span>
        </div>
      </div>

      {/* 4 Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles.map((r, idx) => {
          const isCurrent = currentUser?.role === r.role;

          return (
            <div
              key={r.role}
              className={`rounded-2xl border transition-all duration-200 p-6 bg-white ${
                isCurrent
                  ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                  : 'border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                    {getRoleIcon(r.role)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {idx + 1}. {r.roleName}
                      </h2>
                      {isCurrent && (
                        <span className="text-[10px] bg-blue-600 text-white font-semibold px-2 py-0.5 rounded-full">
                          บทบาทปัจจุบัน
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{r.department}</div>
                  </div>
                </div>

                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${r.badgeColor}`}>
                  {r.role}
                </span>
              </div>

              {/* Account Details */}
              <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-600">ผู้ใช้งานตัวอย่าง: <strong>{r.name}</strong></span>
                </div>
                <div className="font-mono text-slate-500">
                  user: <strong className="text-slate-700">{r.username}</strong>
                </div>
              </div>

              {/* Permissions list */}
              <div className="mt-4 space-y-2">
                <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-slate-400" />
                  <span>ขอบเขตสิทธิ์การใช้งาน (Permissions):</span>
                </div>
                <ul className="space-y-1.5 pl-1">
                  {r.permissions.map((perm, pIdx) => (
                    <li key={pIdx} className="text-xs text-slate-600 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{perm}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
