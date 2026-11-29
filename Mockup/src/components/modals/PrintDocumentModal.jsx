import React from 'react';
import { X, Printer } from 'lucide-react';

export default function PrintDocumentModal({ doc, onClose }) {
  if (!doc) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl border border-slate-200 my-8">
        <div className="flex items-center justify-between border-b pb-4 mb-6 no-print">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            ตัวอย่างเอกสารมาตรฐานสำหรับสั่งพิมพ์ / บันทึก PDF
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-4 h-4" /> สั่งพิมพ์ / บันทึกเป็น PDF
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="border-b-2 border-[#0095ff] pb-5">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold text-slate-800">บริษัท เจริญทรัพย์มั่งคั่ง (ภูเก็ต) จำกัด</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                CHAROENSUP WEALTH MANAGER (PHUKET) CO., LTD.
                <br />
                99/88 ถ.พังงา ต.ตลาดใหญ่ อ.เมือง จ.ภูเก็ต 83000
                <br />
                โทร: 076-219999 • เลขประจำตัวผู้เสียภาษี: 0835560009999 (สำนักงานใหญ่)
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-[#0077d9] tracking-tight">{doc.typeName}</div>
              <div className="text-sm font-mono font-bold text-slate-700 mt-1">{doc.code}</div>
              <div className="text-xs text-slate-500 mt-1">วันที่: {doc.date}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 my-5 text-xs">
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-1">
            <span className="font-bold text-slate-700 block">ข้อมูลลูกค้า:</span>
            <div className="font-bold text-slate-900 text-sm">{doc.customer.name}</div>
            <div className="text-slate-600">{doc.customer.address}</div>
            <div className="text-slate-600">โทร: {doc.customer.phone}</div>
            <div className="font-mono text-slate-800 font-semibold">เลขประจำตัวผู้เสียภาษี: {doc.customer.taxId}</div>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-1 text-right">
            <span className="font-bold text-slate-700 block">เงื่อนไขการค้าและภาษี:</span>
            <div className="text-slate-800 font-semibold">
              การคิดภาษี:{' '}
              {doc.vatType === 'inclusive'
                ? 'ราคารวม VAT 7%'
                : doc.vatType === 'exclusive'
                ? 'ราคาแยกนอก VAT 7%'
                : 'ไม่คิด VAT'}
            </div>
            <div className="text-slate-800 font-semibold">เงื่อนไขชำระเงิน: {doc.paymentTerms}</div>
            <div className="text-slate-500 mt-2">หน่วยนับสินค้า: แพ็ค</div>
          </div>
        </div>

        <table className="w-full text-left text-xs my-5 border-collapse">
          <thead>
            <tr className="border-b-2 border-[#0095ff]/40 bg-[#f0f8ff] font-bold text-[#005fb3]">
              <th className="py-2.5 px-3">ลำดับ</th>
              <th className="py-2.5 px-3">รายการสินค้าเครื่องเขียน</th>
              <th className="py-2.5 px-3 text-center">หน่วยนับ</th>
              <th className="py-2.5 px-3 text-center">จำนวน</th>
              <th className="py-2.5 px-3 text-right">ราคา/แพ็ค</th>
              <th className="py-2.5 px-3 text-right">จำนวนเงิน (บาท)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {doc.items.map((it, idx) => (
              <tr key={idx}>
                <td className="py-2.5 px-3 text-slate-500 font-mono">{idx + 1}</td>
                <td className="py-2.5 px-3 font-medium text-slate-900">{it.name}</td>
                <td className="py-2.5 px-3 text-center font-semibold text-[#0077d9]">แพ็ค</td>
                <td className="py-2.5 px-3 text-center font-mono font-bold">
                  {it.qty || it.fulfilledQty || it.orderedQty}
                </td>
                <td className="py-2.5 px-3 text-right font-mono">฿{it.price.toFixed(2)}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold">
                  ฿{((it.qty || it.fulfilledQty || it.orderedQty) * it.price).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end my-4">
          <div className="w-64 space-y-1.5 text-xs font-mono">
            <div className="flex justify-between text-slate-600">
              <span>ยอดรวมก่อนภาษี:</span>
              <span>฿{doc.subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>ภาษีมูลค่าเพิ่ม 7%:</span>
              <span>฿{doc.vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[#0077d9] pt-1.5 border-t-2 border-[#0095ff]">
              <span>ยอดเงินสุทธิ:</span>
              <span>฿{doc.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mt-12 pt-6 border-t border-slate-200 text-center text-xs text-slate-600">
          <div>
            <div className="border-b border-slate-400 w-48 mx-auto mb-2"></div>
            <p>ผู้รับสินค้า / ผู้มีอำนาจลงนาม</p>
            <p className="text-[10px] text-slate-400 mt-1">วันที่ ...../...../..........</p>
          </div>
          <div>
            <div className="border-b border-slate-400 w-48 mx-auto mb-2"></div>
            <p>ในนาม บริษัท เจริญทรัพย์มั่งคั่ง (ภูเก็ต) จำกัด</p>
            <p className="text-[10px] text-slate-400 mt-1">วันที่ ...../...../..........</p>
          </div>
        </div>
      </div>
    </div>
  );
}
