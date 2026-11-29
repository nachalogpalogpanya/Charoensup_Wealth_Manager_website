import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash2, X, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomersPage() {
  const { customers, permissions, showToast, handleSaveCustomer, handleDeleteCustomer } = useApp();

  const [search, setSearch] = useState('');
  const [showNewCustModal, setShowNewCustModal] = useState(false);
  const [editingCust, setEditingCust] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.taxId.includes(search) ||
      c.phone.includes(search)
  );

  const requestDelete = (cust) => {
    if (!permissions.canDeleteCustomers) {
      showToast('❌ สิทธิ์ไม่เพียงพอ: เฉพาะ Admin / Owner เท่านั้นที่สามารถลบข้อมูลลูกค้าได้');
      return;
    }
    setDeleteTarget(cust);
  };

  return (
    <div className="space-y-5">
      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-base text-slate-800">ยืนยันการลบข้อมูลลูกค้า</h3>
            <p className="text-xs text-slate-600">
              คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลลูกค้า <strong>"{deleteTarget.name}"</strong>?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  handleDeleteCustomer(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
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
          <h2 className="text-lg font-bold text-slate-800">ผู้ติดต่อ / ฐานข้อมูลลูกค้า</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            จัดการข้อมูลลูกค้า นิติบุคคล โรงเรียน พร้อมเลขประจำตัวผู้เสียภาษี 13 หลัก
          </p>
        </div>
        <div>
          <button
            onClick={() => setShowNewCustModal(true)}
            className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> เพิ่มลูกค้าใหม่
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="ค้นหาด้วยชื่อลูกค้า, เลขประจำตัวผู้เสียภาษี 13 หลัก หรือเบอร์โทร..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#0095ff] focus:ring-2 focus:ring-[#0095ff]/20"
          />
        </div>
      </div>

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 hover:border-[#0095ff]/50 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-semibold text-[#0077d9] bg-[#f0f8ff] px-2 py-0.5 rounded border border-[#bae3fd]">
                  {c.id}
                </span>
                <h3 className="font-bold text-slate-800 text-sm mt-1.5">{c.name}</h3>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-md">
                  เครดิต: {c.creditTerm}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                    c.vatType === 'inclusive'
                      ? 'bg-[#f0f8ff] text-[#0077d9] border-[#bae3fd]'
                      : c.vatType === 'exclusive'
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  {c.vatType === 'inclusive'
                    ? 'VAT ใน (7%)'
                    : c.vatType === 'exclusive'
                    ? 'VAT นอก (7%)'
                    : 'ไม่มี VAT'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div className="flex items-start gap-2">
                <span className="font-semibold text-slate-500 shrink-0 w-28">เลขประจำตัวผู้เสียภาษี:</span>
                <span className="font-mono text-slate-800 font-medium">{c.taxId}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-semibold text-slate-500 shrink-0 w-28">เบอร์โทรศัพท์:</span>
                <span className="text-slate-800">{c.phone}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-semibold text-slate-500 shrink-0 w-28">ที่อยู่ออกใบกำกับ:</span>
                <span className="text-slate-600 leading-relaxed">{c.address}</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                onClick={() => {
                  if (!permissions.canEditCustomers) {
                    showToast('❌ สิทธิ์ไม่เพียงพอสำหรับการแก้ไขข้อมูลลูกค้า');
                    return;
                  }
                  setEditingCust(c);
                }}
                className="text-xs bg-[#f0f8ff] text-[#0077d9] hover:bg-[#e0f1fe] font-semibold px-3 py-1.5 rounded-xl border border-[#bae3fd] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" /> แก้ไขข้อมูล
              </button>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => requestDelete(c)}
                  disabled={!permissions.canDeleteCustomers}
                  title={permissions.canDeleteCustomers ? 'ลบลูกค้า' : 'สิทธิ์เฉพาะ Admin / Owner เท่านั้น'}
                  className={`p-1.5 rounded-lg ${
                    permissions.canDeleteCustomers
                      ? 'text-rose-500 hover:bg-rose-50 cursor-pointer'
                      : 'text-slate-300 cursor-not-allowed'
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Customer Modal */}
      {editingCust && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-800">แก้ไขข้อมูลลูกค้า ({editingCust.id})</h3>
              <button
                onClick={() => setEditingCust(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const updatedC = {
                  ...editingCust,
                  name: fd.get('name'),
                  taxId: fd.get('taxId'),
                  phone: fd.get('phone'),
                  address: fd.get('address'),
                  creditTerm: fd.get('creditTerm'),
                  vatType: fd.get('vatType') || 'inclusive'
                };
                handleSaveCustomer(updatedC);
                setEditingCust(null);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ชื่อลูกค้า / นิติบุคคล / โรงเรียน *
                </label>
                <input
                  required
                  name="name"
                  defaultValue={editingCust.name}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    เลขประจำตัวผู้เสียภาษี (13 หลัก) *
                  </label>
                  <input
                    required
                    name="taxId"
                    maxLength="13"
                    defaultValue={editingCust.taxId}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff] font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">เบอร์โทรศัพท์ *</label>
                  <input
                    required
                    name="phone"
                    defaultValue={editingCust.phone}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    เงื่อนไขการชำระเงิน (Credit Term)
                  </label>
                  <select
                    name="creditTerm"
                    defaultValue={editingCust.creditTerm}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                  >
                    <option value="เงินสด">เงินสด</option>
                    <option value="15 วัน">15 วัน</option>
                    <option value="30 วัน">30 วัน</option>
                    <option value="45 วัน">45 วัน</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">รูปแบบการคิดภาษี (VAT)</label>
                  <select
                    name="vatType"
                    defaultValue={editingCust.vatType || 'inclusive'}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                  >
                    <option value="inclusive">VAT ใน (ราคารวม VAT 7%)</option>
                    <option value="exclusive">VAT นอก (ราคาแยกนอก VAT 7%)</option>
                    <option value="none">ไม่มี VAT (ไม่คิดภาษี)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ที่อยู่ออกใบกำกับภาษีและจัดส่ง *
                </label>
                <textarea
                  required
                  name="address"
                  rows="3"
                  defaultValue={editingCust.address}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                ></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingCust(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-slate-700 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-lg font-semibold shadow-sm cursor-pointer"
                >
                  บันทึกการแก้ไข
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Customer Modal */}
      {showNewCustModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-800">เพิ่มข้อมูลลูกค้าใหม่</h3>
              <button
                onClick={() => setShowNewCustModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const newC = {
                  id: `C${(customers.length + 1).toString().padStart(3, '0')}`,
                  name: fd.get('name'),
                  taxId: fd.get('taxId'),
                  phone: fd.get('phone'),
                  address: fd.get('address'),
                  creditTerm: fd.get('creditTerm') || '30 วัน',
                  vatType: fd.get('vatType') || 'inclusive'
                };
                handleSaveCustomer(newC);
                setShowNewCustModal(false);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ชื่อลูกค้า / นิติบุคคล / โรงเรียน *
                </label>
                <input
                  required
                  name="name"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                  placeholder="เช่น บจก. ภูเก็ตเครื่องเขียนพาณิชย์"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    เลขประจำตัวผู้เสียภาษี (13 หลัก) *
                  </label>
                  <input
                    required
                    name="taxId"
                    maxLength="13"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff] font-mono"
                    placeholder="0835562001234"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">เบอร์โทรศัพท์ *</label>
                  <input
                    required
                    name="phone"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                    placeholder="076-215888"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    เงื่อนไขการชำระเงิน (Credit Term)
                  </label>
                  <select
                    name="creditTerm"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                  >
                    <option value="เงินสด">เงินสด</option>
                    <option value="เครดิต 15 วัน">เครดิต 15 วัน</option>
                    <option value="เครดิต 30 วัน">เครดิต 30 วัน</option>
                    <option value="เครดิต 45 วัน">เครดิต 45 วัน</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">รูปแบบการคิดภาษี (VAT)</label>
                  <select
                    name="vatType"
                    defaultValue="inclusive"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                  >
                    <option value="inclusive">VAT ใน (ราคารวม VAT 7%)</option>
                    <option value="exclusive">VAT นอก (ราคาแยกนอก VAT 7%)</option>
                    <option value="none">ไม่มี VAT (ไม่คิดภาษี)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ที่อยู่ออกใบกำกับภาษีและจัดส่ง *
                </label>
                <textarea
                  required
                  name="address"
                  rows="3"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
                  placeholder="เลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์"
                ></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowNewCustModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-slate-700 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-lg font-semibold shadow-sm cursor-pointer"
                >
                  บันทึกข้อมูลลูกค้า
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
