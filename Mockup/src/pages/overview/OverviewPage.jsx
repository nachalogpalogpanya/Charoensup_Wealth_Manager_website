import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Warehouse,
  AlertTriangle,
  Truck,
  Plus,
  Package,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function OverviewPage() {
  const navigate = useNavigate();
  const {
    products,
    documents,
    stockLogs,
    lowStockCount,
    setShowNewDocModal,
    setShowStockInModal,
    permissions
  } = useApp();
  const { currentUser } = useAuth();

  const totalStockPacks = products.reduce((acc, p) => acc + p.stock, 0);
  const totalSales = documents.reduce((acc, d) => acc + d.grandTotal, 0);

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#f0f8ff] text-[#0095ff] border border-[#bae3fd]">
              ภาพรวมกิจการ (Business Overview)
            </span>
            <span className="text-xs text-slate-400">สวัสดีคุณ {currentUser?.name || 'ผู้ใช้งาน'}</span>
          </div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">บริษัท เจริญทรัพย์มั่งคั่ง (ภูเก็ต) จำกัด</h2>
          <p className="text-slate-500 text-xs mt-1">
            สรุปยอดขาย เอกสารทางบัญชี และความเคลื่อนไหวของคลังสินค้าหน่วยแพ็คแบบเรียลไทม์
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowNewDocModal(true)}
            className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> สร้างเอกสารการขาย
          </button>
          {permissions.canStockInAdjust && (
            <button
              onClick={() => setShowStockInModal(true)}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-300 transition-all cursor-pointer"
            >
              <Package className="w-4 h-4 text-[#0095ff]" /> รับสินค้าเข้าคลัง
            </button>
          )}
          <button
            onClick={() => navigate('/products')}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-300 transition-all cursor-pointer"
          >
            <Truck className="w-4 h-4 text-slate-500" /> สถานะจัดส่ง
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm border-t-4 border-t-[#0095ff]">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{currentUser?.role === 'staff' ? 'ยอดขายวันนี้' : 'ยอดขายเดือนนี้ (พ.ย. 2026)'}</span>
            <span className="p-2 bg-[#f0f8ff] text-[#0095ff] rounded-xl">
              <FileText className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800 mt-2">
            ฿{totalSales.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-600 font-semibold">
            <span>↑ +14.2% MoM</span>
            <span className="text-slate-400 font-normal">เทียบเดือนก่อน</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm border-t-4 border-t-emerald-500">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>สต็อกคงเหลือรวม</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Warehouse className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800 mt-2">
            {totalStockPacks.toLocaleString()} <span className="text-sm font-normal text-slate-400">แพ็ค</span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500 font-medium">
            <span>หน่วยนับมาตรฐาน: แพ็ค</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm border-t-4 border-t-amber-500">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>แจ้งเตือนสินค้าใกล้หมด</span>
            <span className="p-2 bg-amber-50 text-amber-500 rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-amber-600 mt-2">
            {lowStockCount} <span className="text-sm font-normal text-slate-400">รายการ</span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-amber-700 font-medium">
            <span>ต่ำกว่าจุดสั่งซื้อขั้นต่ำ</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm border-t-4 border-t-indigo-500">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>เอกสารในระบบทั้งหมด</span>
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Truck className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800 mt-2">
            {documents.length} <span className="text-sm font-normal text-slate-400">ฉบับ</span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-[#0077d9] font-medium">
            <span>QT → INV → DO → RC</span>
          </div>
        </div>
      </div>

      {/* Low stock alert */}
      {lowStockCount > 0 && (
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-amber-900 text-sm">
                แจ้งเตือน: สินค้าคงคลังใกล้หมด {lowStockCount} รายการ (ต่ำกว่าค่า Min Stock)
              </h4>
              <p className="text-xs text-amber-700 mt-0.5">
                กรุณาสั่งซื้อสินค้าเพิ่มเพื่อป้องกันสินค้าขาดสต็อกในการออกใบส่งสินค้า
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {products
                  .filter((p) => p.stock <= p.minStock)
                  .map((p) => (
                    <span
                      key={p.id}
                      className="text-xs bg-white text-amber-900 border border-amber-200 px-2.5 py-0.5 rounded-md font-medium"
                    >
                      {p.name} (คงเหลือ: {p.stock} แพ็ค / ขั้นต่ำ: {p.minStock} แพ็ค)
                    </span>
                  ))}
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/products')}
            className="text-xs font-semibold text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-colors cursor-pointer"
          >
            จัดการสต็อก →
          </button>
        </div>
      )}

      {/* Recent documents and stock movement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">เอกสารการขายล่าสุด</h3>
              <p className="text-xs text-slate-400">ลำดับวงจรเอกสาร QT → INV → DO → RC</p>
            </div>
            <button
              onClick={() => navigate('/sales')}
              className="text-xs text-[#0095ff] hover:text-[#0077d9] font-semibold cursor-pointer"
            >
              ดูทั้งหมด ({documents.length}) →
            </button>
          </div>

          <div className="space-y-2.5">
            {documents.slice(0, 4).map((doc) => (
              <div
                key={doc.id}
                className="p-3 bg-slate-50/70 hover:bg-[#f0f8ff]/60 rounded-xl border border-slate-200/70 transition-colors flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`text-[11px] font-bold px-2 py-1 rounded shrink-0 ${
                      doc.type === 'QT'
                        ? 'bg-amber-100 text-amber-800'
                        : doc.type === 'INV'
                        ? 'bg-[#e0f1fe] text-[#0077d9]'
                        : doc.type === 'DO'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {doc.type}
                  </span>
                  <div className="truncate">
                    <div className="font-semibold text-xs text-slate-800 truncate">
                      {doc.code} - {doc.customer.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {doc.date} • {doc.items.length} รายการ
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-xs text-slate-800">
                    ฿{doc.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      doc.status.includes('เสร็จสิ้น')
                        ? 'bg-emerald-100 text-emerald-700'
                        : doc.status.includes('ขาดส่ง') || doc.status.includes('เท่าที่มี')
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#e0f1fe] text-[#0077d9]'
                    }`}
                  >
                    {doc.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">ประวัติการเคลื่อนไหวสต็อก (Stock Movement)</h3>
              <p className="text-xs text-slate-400">บันทึกรับเข้า (In), จ่ายออก (Out) และปรับยอด (Adjust)</p>
            </div>
            <button
              onClick={() => navigate('/products')}
              className="text-xs text-[#0095ff] hover:text-[#0077d9] font-semibold cursor-pointer"
            >
              คลังสินค้า →
            </button>
          </div>

          <div className="space-y-2.5">
            {stockLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/70 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`text-[10px] font-bold px-2 py-1 rounded shrink-0 ${
                      log.type === 'Stock In'
                        ? 'bg-emerald-100 text-emerald-800'
                        : log.type === 'Stock Out'
                        ? 'bg-[#e0f1fe] text-[#0077d9]'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {log.type}
                  </span>
                  <div className="truncate">
                    <div className="font-medium text-xs text-slate-800 truncate">{log.productName}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {log.date} • {log.user}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className={`font-bold text-xs ${log.qty > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {log.qty > 0 ? `+${log.qty}` : log.qty} {log.unit}
                  </span>
                  <div className="text-[10px] text-slate-400">{log.ref}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
