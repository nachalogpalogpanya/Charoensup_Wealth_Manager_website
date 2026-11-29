import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, BarChart3, FileText, Package, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

// Mock 6-month sales data (current year vs previous year)
const MOCK_MONTHLY = [
  { month: 'ก.ค.', thisYear: 285000, lastYear: 210000 },
  { month: 'ส.ค.', thisYear: 320000, lastYear: 240000 },
  { month: 'ก.ย.', thisYear: 298000, lastYear: 255000 },
  { month: 'ต.ค.', thisYear: 410000, lastYear: 310000 },
  { month: 'พ.ย.', thisYear: 375000, lastYear: 290000 },
  { month: 'ธ.ค.', thisYear: 462000, lastYear: 358000 },
];

const TOP_CATEGORIES = [
  { name: 'อาหารทะเลแช่แข็ง', value: 42, color: '#0095ff' },
  { name: 'ผักและผลไม้สด', value: 28, color: '#10b981' },
  { name: 'เครื่องดื่ม', value: 18, color: '#f59e0b' },
  { name: 'วัตถุดิบประกอบอาหาร', value: 12, color: '#8b5cf6' },
];

function formatBaht(n) {
  return n >= 1000000
    ? `${(n / 1000000).toFixed(2)}M`
    : n >= 1000
    ? `${(n / 1000).toFixed(0)}K`
    : n.toString();
}

function StatCard({ icon: Icon, label, value, change, positive, color = 'blue' }) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {change !== undefined && (
          <span className={`text-xs font-semibold flex items-center gap-0.5 px-2 py-0.5 rounded-full ${
            positive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
          }`}>
            {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {change}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}

export default function ReportsPage() {
  const { documents, products, customers } = useApp();

  const totalRevenue = useMemo(() =>
    documents.reduce((s, d) => s + (d.grandTotal || 0), 0), [documents]);

  const maxBar = Math.max(...MOCK_MONTHLY.map(m => Math.max(m.thisYear, m.lastYear)));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">รายงานผล</h1>
        <p className="text-sm text-slate-500 mt-1">วิเคราะห์สถิติยอดขาย สินค้า และเอกสารทางธุรกิจ</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrendingUp}
          label="ยอดขายรวม (Mock)"
          value={`฿${formatBaht(totalRevenue)}`}
          change="+15.2% MoM"
          positive
          color="blue"
        />
        <StatCard
          icon={FileText}
          label="เอกสารทั้งหมด"
          value={documents.length}
          change="+29.1% YoY"
          positive
          color="green"
        />
        <StatCard
          icon={Package}
          label="รายการสินค้า"
          value={products.length}
          color="amber"
        />
        <StatCard
          icon={Users}
          label="ลูกค้าทั้งหมด"
          value={customers.length}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: 6-month comparison */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">เปรียบเทียบยอดขาย 6 เดือน</h3>
              <p className="text-xs text-slate-500 mt-0.5">ปีนี้ vs ปีที่แล้ว (ล้านบาท)</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#0095ff] inline-block"></span>ปีนี้
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-slate-200 inline-block"></span>ปีที่แล้ว
              </span>
            </div>
          </div>

          <div className="flex items-end gap-3 h-52">
            {MOCK_MONTHLY.map((m) => {
              const h1 = Math.round((m.thisYear / maxBar) * 100);
              const h2 = Math.round((m.lastYear / maxBar) * 100);
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex items-end justify-center gap-0.5" style={{ height: '180px' }}>
                    <div
                      title={`ปีนี้: ฿${m.thisYear.toLocaleString()}`}
                      className="flex-1 bg-[#0095ff] rounded-t-lg hover:bg-[#0077d9] transition-all cursor-default"
                      style={{ height: `${h1}%` }}
                    />
                    <div
                      title={`ปีที่แล้ว: ฿${m.lastYear.toLocaleString()}`}
                      className="flex-1 bg-slate-200 rounded-t-lg hover:bg-slate-300 transition-all cursor-default"
                      style={{ height: `${h2}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Categories Donut-style */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-1">สัดส่วนยอดขายตามหมวด</h3>
          <p className="text-xs text-slate-500 mb-5">สะสมปีปัจจุบัน</p>

          <div className="space-y-3.5">
            {TOP_CATEGORIES.map((cat) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-slate-700">{cat.name}</span>
                  <span className="text-xs font-bold text-slate-900">{cat.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${cat.value}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">อัตราการเติบโต MoM</span>
              <span className="text-emerald-600 font-bold">+15.2%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">อัตราการเติบโต YoY</span>
              <span className="text-emerald-600 font-bold">+29.1%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">เอกสารที่อนุมัติแล้ว</span>
              <span className="text-blue-600 font-bold">
                {documents.filter(d => d.status === 'อนุมัติแล้ว').length} รายการ
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Document Status Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 mb-4">สรุปสถานะเอกสาร</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'ใบเสนอราคา (QT)', count: documents.filter(d => d.type === 'QT').length, color: 'bg-blue-100 text-blue-700' },
            { label: 'ใบแจ้งหนี้ (INV)', count: documents.filter(d => d.type === 'INV').length, color: 'bg-amber-100 text-amber-700' },
            { label: 'ใบส่งสินค้า (DO)', count: documents.filter(d => d.type === 'DO').length, color: 'bg-emerald-100 text-emerald-700' },
            { label: 'ใบเสร็จ (RC)', count: documents.filter(d => d.type === 'RC').length, color: 'bg-purple-100 text-purple-700' },
          ].map((item) => (
            <div key={item.label} className={`rounded-xl p-4 ${item.color}`}>
              <div className="text-2xl font-bold">{item.count}</div>
              <div className="text-xs font-medium mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-400 text-center">
        * ข้อมูลในหน้านี้เป็น Mockup เพื่อการออกแบบ ข้อมูลจริงจะเชื่อมต่อกับ Backend ในระบบจริง
      </p>
    </div>
  );
}
