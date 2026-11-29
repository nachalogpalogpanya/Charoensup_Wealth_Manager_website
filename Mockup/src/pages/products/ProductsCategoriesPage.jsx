import React, { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  Warehouse,
  Truck,
  History,
  AlertTriangle,
  Edit2,
  Trash2,
  Calendar
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ProductsCategoriesPage() {
  const {
    products,
    categories,
    stockLogs,
    documents,
    permissions,
    showToast,
    setShowNewProductModal,
    setShowStockInModal,
    setShowFulfillmentModal,
    handleDeleteProduct
  } = useApp();

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'balance' | 'fulfillment' | 'history'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedDate, setSelectedDate] = useState('2026-11-15');

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchQuery =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  const requestDelete = (prod) => {
    if (!permissions.canDeleteProducts) {
      showToast('❌ สิทธิ์ไม่เพียงพอ: เฉพาะ Admin / Owner เท่านั้นที่สามารถลบสินค้าได้');
      return;
    }
    setDeleteTarget(prod);
  };

  const fulfillmentDocs = documents.filter((d) => d.type === 'DO' || d.type === 'INV');

  return (
    <div className="space-y-5">
      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-base text-slate-800">ยืนยันการลบสินค้า</h3>
            <p className="text-xs text-slate-600">
              คุณแน่ใจหรือไม่ว่าต้องการลบรายการสินค้า <strong>"{deleteTarget.name}"</strong> ออกจากระบบ?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  handleDeleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold"
              >
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-800">สินค้าและคลังสินค้า</h2>
            <span className="bg-[#f0f8ff] text-[#0077d9] text-xs font-semibold px-2.5 py-0.5 rounded-md border border-[#bae3fd]">
              หน่วยนับ: แพ็ค เท่านั้น
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            จัดการรายการสินค้า สต็อกคงคลัง และการยืนยันจัดส่งสินค้า (Fulfillment)
          </p>
        </div>
        <div className="flex items-center gap-2">
          {permissions.canStockInAdjust && (
            <button
              onClick={() => setShowStockInModal(true)}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Package className="w-4 h-4 text-[#0095ff]" /> ปรับยอดสต็อก
            </button>
          )}
          <button
            onClick={() => {
              if (!permissions.canEditProducts) {
                showToast('❌ สิทธิ์ไม่เพียงพอสำหรับการเพิ่มสินค้า');
                return;
              }
              setShowNewProductModal(true);
            }}
            disabled={!permissions.canEditProducts}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all ${
              permissions.canEditProducts
                ? 'bg-[#0095ff] hover:bg-[#0077d9] text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Plus className="w-4 h-4" /> เพิ่มสินค้าใหม่
          </button>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-4 pt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-3 pt-1 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'products'
                ? 'border-[#0095ff] text-[#0095ff]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            รายการสินค้าและหมวดหมู่ ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('balance')}
            className={`pb-3 pt-1 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'balance'
                ? 'border-[#0095ff] text-[#0095ff]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            ยอดสินค้าคงเหลือ (Real-time Stock)
          </button>
          <button
            onClick={() => setActiveTab('fulfillment')}
            className={`pb-3 pt-1 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'fulfillment'
                ? 'border-[#0095ff] text-[#0095ff]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>ยืนยันส่งสินค้า (Fulfillment)</span>
          </button>
          {permissions.canViewHistoryStock && (
            <button
              onClick={() => setActiveTab('history')}
              className={`pb-3 pt-1 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'history'
                  ? 'border-[#0095ff] text-[#0095ff]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <History className="w-4 h-4" />
              <span>ประวัติความเคลื่อนไหวสต็อก (Stock Logs)</span>
            </button>
          )}
        </div>

        {activeTab === 'balance' && permissions.canViewHistoryStock && (
          <div className="flex items-center gap-2 mb-2 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-500 font-medium">สต็อก ณ วันที่:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                showToast(`กำลังโหลดข้อมูลสต็อกย้อนหลัง ณ วันที่ ${e.target.value}`);
              }}
              className="bg-white border border-slate-200 rounded px-2 py-0.5 text-slate-700 text-xs focus:outline-none focus:border-[#0095ff]"
            />
          </div>
        )}
      </div>

      {/* TAB 1: PRODUCTS LIST */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="ค้นหาด้วยรหัสสินค้า หรือ ชื่อสินค้า..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#0095ff] focus:ring-2 focus:ring-[#0095ff]/20"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#0095ff] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                ทั้งหมด ({products.length})
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCategory(c)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === c
                      ? 'bg-[#0095ff] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f8fafc] text-slate-500 text-xs font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">รหัสสินค้า</th>
                    <th className="px-5 py-3.5">ชื่อสินค้าเครื่องเขียน</th>
                    <th className="px-5 py-3.5">หมวดหมู่</th>
                    <th className="px-5 py-3.5 text-center">หน่วยนับ</th>
                    <th className="px-5 py-3.5 text-right">ราคาทุน</th>
                    <th className="px-5 py-3.5 text-right">ราคาขายส่ง</th>
                    <th className="px-5 py-3.5 text-center">คงเหลือ (แพ็ค)</th>
                    <th className="px-5 py-3.5 text-center">สถานะสต็อก</th>
                    <th className="px-5 py-3.5 text-center">การจัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredProducts.map((p) => {
                    const isLow = p.stock <= p.minStock;
                    return (
                      <tr key={p.id} className="hover:bg-[#f0f8ff]/40 transition-colors">
                        <td className="px-5 py-3.5 font-mono font-medium text-[#0077d9]">{p.id}</td>
                        <td className="px-5 py-3.5 font-semibold text-slate-800">{p.name}</td>
                        <td className="px-5 py-3.5 text-slate-600">
                          <span className="bg-slate-100 px-2.5 py-1 rounded text-[11px]">{p.category}</span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className="bg-[#f0f8ff] text-[#0077d9] text-[11px] font-bold px-2 py-0.5 rounded border border-[#bae3fd]">
                            {p.unit}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right text-slate-500 font-mono">฿{p.cost.toFixed(2)}</td>
                        <td className="px-5 py-3.5 text-right font-bold text-slate-800 font-mono">
                          ฿{p.price.toFixed(2)}
                        </td>
                        <td className="px-5 py-3.5 text-center font-bold text-sm font-mono">
                          <span className={isLow ? 'text-amber-600' : 'text-slate-800'}>{p.stock}</span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          {isLow ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                              <AlertTriangle className="w-3.5 h-3.5" /> ใกล้หมด (≤{p.minStock})
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                              ปกติ
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => {
                                if (!permissions.canEditProducts) {
                                  showToast('❌ สิทธิ์ไม่เพียงพอสำหรับการแก้ไข');
                                  return;
                                }
                                showToast(`แก้ไขข้อมูล ${p.name}`);
                              }}
                              disabled={!permissions.canEditProducts}
                              title={permissions.canEditProducts ? 'แก้ไข' : 'สิทธิ์เฉพาะผู้ได้รับอนุญาต'}
                              className={`p-1.5 rounded-lg ${
                                permissions.canEditProducts
                                  ? 'text-slate-500 hover:bg-[#f0f8ff] hover:text-[#0095ff] cursor-pointer'
                                  : 'text-slate-300 cursor-not-allowed'
                              }`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => requestDelete(p)}
                              disabled={!permissions.canDeleteProducts}
                              title={permissions.canDeleteProducts ? 'ลบสินค้า' : 'สิทธิ์เฉพาะ Admin / Owner'}
                              className={`p-1.5 rounded-lg ${
                                permissions.canDeleteProducts
                                  ? 'text-rose-500 hover:bg-rose-50 cursor-pointer'
                                  : 'text-slate-300 cursor-not-allowed'
                              }`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY BALANCE */}
      {activeTab === 'balance' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-3.5 bg-[#f8fafc] border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">รายการสต็อกปัจจุบัน (หน่วยนับ: แพ็ค)</span>
            <span className="text-slate-400">อัปเดตตัดสต็อกอัตโนมัติทันทีที่มีการเปิดใบส่งสินค้า</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f8fafc] text-slate-500 text-xs font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">รหัสสินค้า</th>
                  <th className="px-5 py-3.5">รายการสินค้า</th>
                  <th className="px-5 py-3.5">หมวดหมู่</th>
                  <th className="px-5 py-3.5 text-center">หน่วยนับ</th>
                  <th className="px-5 py-3.5 text-center">จุดสั่งซื้อขั้นต่ำ (Min)</th>
                  <th className="px-5 py-3.5 text-center">คงเหลือปัจจุบัน (แพ็ค)</th>
                  <th className="px-5 py-3.5 text-center">สถานะ</th>
                  <th className="px-5 py-3.5 text-center">การดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {products.map((p) => {
                  const isLow = p.stock <= p.minStock;
                  return (
                    <tr key={p.id} className="hover:bg-[#f0f8ff]/40">
                      <td className="px-5 py-3.5 font-mono font-medium text-[#0077d9]">{p.id}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">{p.name}</td>
                      <td className="px-5 py-3.5 text-slate-500">{p.category}</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="bg-[#f0f8ff] text-[#0077d9] text-[11px] font-bold px-2 py-0.5 rounded border border-[#bae3fd]">
                          {p.unit}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center font-mono text-slate-500">{p.minStock} แพ็ค</td>
                      <td className="px-5 py-3.5 text-center font-mono font-bold text-sm">
                        <span className={isLow ? 'text-amber-600' : 'text-slate-800'}>{p.stock}</span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {isLow ? (
                          <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> ต้องสั่งเพิ่ม
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            เพียงพอ
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {permissions.canStockInAdjust ? (
                          <button
                            onClick={() => setShowStockInModal(true)}
                            className="text-xs bg-white hover:bg-[#f0f8ff] text-[#0077d9] border border-slate-200 hover:border-[#0095ff] font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                          >
                            ปรับยอดสต็อก
                          </button>
                        ) : (
                          <span className="text-xs text-slate-300">ดูได้อย่างเดียว</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: FULFILLMENT */}
      {activeTab === 'fulfillment' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">รายการรอตรวจสอบและยืนยันการจัดส่งสินค้า</h3>
              <p className="text-xs text-slate-500">
                แจ้งสรุปรายการที่จัดส่งครบถ้วนหรือขาดส่ง หากสต็อกไม่พอ สามารถยืนยันจัดส่งตามจำนวนที่มีอยู่จริงได้
              </p>
            </div>
            <span className="bg-[#f0f8ff] text-[#0077d9] text-xs font-semibold px-2.5 py-1 rounded-md border border-[#bae3fd]">
              รองรับสิทธิ์: Admin, Warehouse, Sales
            </span>
          </div>

          <div className="space-y-3">
            {fulfillmentDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#0077d9]">{doc.code}</span>
                    <span className="text-xs text-slate-500 font-medium">({doc.typeName})</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        doc.fulfillmentStatus === 'ส่งครบแล้ว'
                          ? 'bg-emerald-100 text-emerald-700'
                          : doc.fulfillmentStatus?.includes('เท่าที่มี')
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#e0f1fe] text-[#0077d9]'
                      }`}
                    >
                      {doc.fulfillmentStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    ลูกค้า: <strong>{doc.customer.name}</strong> • วันที่: {doc.date}
                  </p>
                  <div className="text-xs text-slate-500">
                    รายการสินค้า:{' '}
                    {doc.items
                      .map((it) => `${it.name} (${it.qty || it.fulfilledQty || it.orderedQty} แพ็ค)`)
                      .join(', ')}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowFulfillmentModal(doc)}
                    className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Truck className="w-4 h-4" /> ยืนยันการจัดส่ง
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: STOCK LOGS */}
      {activeTab === 'history' && permissions.canViewHistoryStock && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-3.5 bg-[#f8fafc] border-b border-slate-200">
            <span className="font-semibold text-slate-700 text-xs">
              บันทึกประวัติการรับเข้า จ่ายออก และปรับยอดสต็อก
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f8fafc] text-slate-500 text-xs font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">วัน-เวลา</th>
                  <th className="px-5 py-3.5">ประเภทการเคลื่อนไหว</th>
                  <th className="px-5 py-3.5">รหัสสินค้า / ชื่อสินค้า</th>
                  <th className="px-5 py-3.5 text-center">จำนวน (แพ็ค)</th>
                  <th className="px-5 py-3.5">เอกสารอ้างอิง</th>
                  <th className="px-5 py-3.5">ผู้ทำรายการ</th>
                  <th className="px-5 py-3.5">หมายเหตุ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {stockLogs.map((l) => (
                  <tr key={l.id} className="hover:bg-[#f0f8ff]/40">
                    <td className="px-5 py-3.5 text-slate-500 font-mono">{l.date}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          l.type === 'Stock In'
                            ? 'bg-emerald-100 text-emerald-800'
                            : l.type === 'Stock Out'
                            ? 'bg-[#e0f1fe] text-[#0077d9]'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {l.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {l.productName} ({l.productId})
                    </td>
                    <td
                      className={`px-5 py-3.5 text-center font-bold font-mono ${
                        l.qty > 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {l.qty > 0 ? `+${l.qty}` : l.qty} {l.unit}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-600">{l.ref}</td>
                    <td className="px-5 py-3.5 text-slate-600">{l.user}</td>
                    <td className="px-5 py-3.5 text-slate-500">{l.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
