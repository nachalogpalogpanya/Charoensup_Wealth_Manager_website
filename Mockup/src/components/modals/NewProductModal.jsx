import React from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function NewProductModal({ onClose }) {
  const { categories, handleAddProduct } = useApp();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-base text-slate-800">เพิ่มรายการสินค้าเครื่องเขียนใหม่</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          หน่วยนับมาตรฐานจะถูกกำหนดเป็น <strong>"แพ็ค"</strong> อัตโนมัติตามนโยบายบริษัท
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const newP = {
              id: `P${Math.floor(100 + Math.random() * 900)}`,
              name: fd.get('name'),
              category: fd.get('category'),
              unit: 'แพ็ค',
              cost: parseFloat(fd.get('cost')),
              price: parseFloat(fd.get('price')),
              stock: parseInt(fd.get('stock'), 10),
              minStock: parseInt(fd.get('minStock'), 10)
            };
            handleAddProduct(newP);
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label className="block font-semibold text-slate-700 mb-1">ชื่อสินค้าเครื่องเขียน *</label>
            <input
              required
              name="name"
              className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
              placeholder="เช่น แฟ้มกระดุม A4 (แพ็ค 12 ชิ้น)"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">หมวดหมู่สินค้า *</label>
            <select
              name="category"
              className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0095ff]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">ราคาทุนต่อแพ็ค (฿) *</label>
              <input
                required
                type="number"
                step="0.5"
                name="cost"
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#0095ff]"
                placeholder="45.00"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">ราคาขายส่งต่อแพ็ค (฿) *</label>
              <input
                required
                type="number"
                step="0.5"
                name="price"
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono font-bold focus:outline-none focus:border-[#0095ff]"
                placeholder="65.00"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">สต็อกเริ่มต้น (แพ็ค) *</label>
              <input
                required
                type="number"
                name="stock"
                defaultValue="50"
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#0095ff]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">จุดเตือนขั้นต่ำ (Min Stock) *</label>
              <input
                required
                type="number"
                name="minStock"
                defaultValue="20"
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#0095ff]"
              />
            </div>
          </div>
          <div className="p-2.5 bg-[#f0f8ff] text-[#0077d9] rounded-lg text-[11px] font-semibold border border-[#bae3fd]">
            หน่วยนับมาตรฐาน: "แพ็ค" (ไม่แตกหน่วยเป็นชิ้นหรือกล่องใหญ่)
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-slate-700"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-lg font-semibold shadow-sm"
            >
              บันทึกสินค้า
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
