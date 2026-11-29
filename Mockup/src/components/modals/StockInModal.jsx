import React, { useState } from 'react';
import { X, Package } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function StockInModal({ onClose }) {
  const { products, handleStockIn } = useApp();
  const { currentUser } = useAuth();

  const [productId, setProductId] = useState(products[0]?.id || 'P001');
  const [type, setType] = useState('Stock In');
  const [qty, setQty] = useState(50);
  const [ref, setRef] = useState('PO-2611-01');
  const [notes, setNotes] = useState('รับเข้าสินค้าจากผู้จัดจำหน่าย');

  const selectedProd = products.find((p) => p.id === productId) || products[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    const actualQty = type === 'Adjust' ? parseInt(qty, 10) : Math.abs(parseInt(qty, 10));
    handleStockIn({
      type,
      productId,
      productName: selectedProd?.name || '',
      qty: actualQty,
      unit: 'แพ็ค',
      user: `${currentUser?.name || 'Admin'} (${currentUser?.role || 'Admin'})`,
      ref,
      notes
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-base text-slate-800">รับสินค้าเข้าคลัง / ปรับปรุงสต็อก</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mb-4">ควบคุมสต็อกสินค้าหน่วย "แพ็ค" มาตรฐาน</p>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">ประเภทการทำรายการ</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('Stock In')}
                className={`p-2.5 rounded-lg font-semibold border ${
                  type === 'Stock In'
                    ? 'bg-[#0095ff] text-white border-[#0077d9]'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                + รับเข้า (Stock In)
              </button>
              <button
                type="button"
                onClick={() => setType('Adjust')}
                className={`p-2.5 rounded-lg font-semibold border ${
                  type === 'Adjust'
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                ± ปรับยอด (Adjust)
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">เลือกสินค้า</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (คงเหลือ: {p.stock} แพ็ค)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">จำนวนที่ต้องการ (หน่วยนับ: แพ็ค)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-base focus:outline-none focus:border-[#0095ff]"
              />
              <span className="font-bold text-slate-600 px-3 py-2 bg-slate-100 rounded-lg">แพ็ค</span>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">เลขที่เอกสารอ้างอิง</label>
            <input
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#0095ff]"
              placeholder="เช่น PO-2611-001 หรือ ADJ-001"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">หมายเหตุ</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
              placeholder="เช่น สินค้าชำรุด หรือรับเข้าประจำสัปดาห์"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-lg font-semibold shadow-sm"
            >
              บันทึกสต็อก
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
