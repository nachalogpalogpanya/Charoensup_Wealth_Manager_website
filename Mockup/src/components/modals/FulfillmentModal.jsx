import React, { useState } from 'react';
import { X, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function FulfillmentModal({ doc, onClose }) {
  const { handleConfirmFulfillment } = useApp();

  const [fulfillmentMode, setFulfillmentMode] = useState('available');
  const [deliveryNotes, setDeliveryNotes] = useState('ยืนยันส่งตามสต็อกที่มีจริงในคลัง');

  if (!doc) return null;

  const handleSave = () => {
    let statusText = '';
    let fulfillmentStatusText = '';

    if (fulfillmentMode === 'full') {
      statusText = 'จัดส่งครบถ้วนแล้ว';
      fulfillmentStatusText = 'ส่งครบแล้ว';
    } else if (fulfillmentMode === 'available') {
      statusText = 'ส่งตามสต็อกที่มีจริง (ค้างส่งส่วนที่เหลือ)';
      fulfillmentStatusText = 'ส่งเท่าที่มีในสต็อกจริง';
    } else {
      statusText = 'ขาดส่ง (รอสต็อกสินค้าเข้าเพิ่ม)';
      fulfillmentStatusText = 'ขาดส่ง';
    }

    const updatedDoc = {
      ...doc,
      status: statusText,
      fulfillmentStatus: fulfillmentStatusText,
      fulfillmentNotes: deliveryNotes
    };

    const deductedItems = doc.items.map((it) => ({
      productId: it.productId,
      fulfilledQty:
        fulfillmentMode === 'full'
          ? it.qty || it.orderedQty
          : fulfillmentMode === 'available'
          ? it.fulfilledQty || Math.min(it.qty || 10, 10)
          : 0
    }));

    handleConfirmFulfillment(updatedDoc, deductedItems);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div>
            <h3 className="font-bold text-base text-slate-800 flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#0095ff]" />
              <span>ยืนยันการจัดส่งสินค้า (Fulfillment)</span>
            </h3>
            <p className="text-xs text-slate-500">เอกสาร: {doc.code} • ลูกค้า: {doc.customer.name}</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="bg-[#f0f8ff] border border-[#bae3fd] p-3 rounded-lg text-[#005fb3] text-xs">
            <strong>เงื่อนไขการจัดส่งสินค้า:</strong>
            <br />
            แจ้งสรุปรายการสินค้าที่จัดส่งครบถ้วนหรือขาดส่ง กรณีสินค้าในคลังไม่เพียงพอ สามารถยืนยันจัดส่งตามจำนวนสต็อกที่มีอยู่จริงได้
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="bg-slate-50 px-3 py-2 font-bold text-slate-700 border-b border-slate-200">
              รายการสินค้าที่ต้องจัดส่ง
            </div>
            <div className="divide-y divide-slate-100 p-2 max-h-40 overflow-y-auto">
              {doc.items.map((it, idx) => (
                <div key={idx} className="py-2 px-1 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-800">{it.name}</div>
                    <div className="text-[11px] text-slate-500">สั่งซื้อ: {it.qty || it.orderedQty} แพ็ค</div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-slate-800 text-xs">{it.qty || it.orderedQty} แพ็ค</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-bold text-slate-700">เลือกผลการตรวจสอบและยืนยันการจัดส่ง:</label>

            <label
              className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                fulfillmentMode === 'full'
                  ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500/30'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="fMode"
                checked={fulfillmentMode === 'full'}
                onChange={() => setFulfillmentMode('full')}
                className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
              />
              <div>
                <div className="font-bold text-slate-800">1. จัดส่งครบถ้วน (Delivered in Full)</div>
                <div className="text-slate-500 text-[11px]">สต็อกในคลังเพียงพอ จัดส่งสินค้าได้ครบ 100% ตามคำสั่งซื้อ</div>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                fulfillmentMode === 'available'
                  ? 'bg-[#f0f8ff] border-[#0095ff] ring-1 ring-[#0095ff]/30'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="fMode"
                checked={fulfillmentMode === 'available'}
                onChange={() => setFulfillmentMode('available')}
                className="mt-0.5 text-[#0095ff] focus:ring-[#0095ff]"
              />
              <div>
                <div className="font-bold text-slate-800">2. ยืนยันจัดส่งตามจำนวนสต็อกที่มีอยู่จริง (Partial Delivery)</div>
                <div className="text-slate-500 text-[11px]">
                  กรณีสินค้าไม่พอ ส่งเท่าที่มีจริงในคลัง ส่วนที่เหลือบันทึกเป็นยอดค้างส่ง
                </div>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                fulfillmentMode === 'backorder'
                  ? 'bg-rose-50 border-rose-500 ring-1 ring-rose-500/30'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="fMode"
                checked={fulfillmentMode === 'backorder'}
                onChange={() => setFulfillmentMode('backorder')}
                className="mt-0.5 text-rose-600 focus:ring-rose-500"
              />
              <div>
                <div className="font-bold text-slate-800">3. ขาดส่ง (Shortfall / Backorder)</div>
                <div className="text-slate-500 text-[11px]">สินค้าหมดคลังชั่วคราว รอสินค้าเข้าเพื่อจัดส่งในรอบถัดไป</div>
              </div>
            </label>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">บันทึกช่วยจำการจัดส่ง</label>
            <input
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-[#0095ff]"
            />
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
              type="button"
              onClick={handleSave}
              className="px-5 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-lg font-semibold shadow-sm"
            >
              บันทึกผลการจัดส่ง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
