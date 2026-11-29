import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CreateDocumentModal({ isOpen, initialCustomer, editingDoc, onClose }) {
  const { customers, products, permissions, showToast, handleSaveDocument } = useApp();

  if (!isOpen && !editingDoc) return null;

  const defaultCustomer = editingDoc ? editingDoc.customer : (initialCustomer || customers[0]);
  const [docType, setDocType] = useState(editingDoc ? editingDoc.type : "QT");
  const [selectedCustomer, setSelectedCustomer] = useState(defaultCustomer);
  const [vatType, setVatType] = useState(editingDoc ? editingDoc.vatType : (defaultCustomer?.vatType || "inclusive"));
  const [paymentTerms, setPaymentTerms] = useState(
    editingDoc
      ? editingDoc.paymentTerms
      : defaultCustomer?.creditTerm
      ? defaultCustomer.creditTerm === 'เงินสด'
        ? 'เก็บเงินสดปลายทาง'
        : `เครดิต ${defaultCustomer.creditTerm}`
      : "เครดิต 30 วัน"
  );
  const [items, setItems] = useState(
    editingDoc
      ? editingDoc.items.map((it) => ({
          productId: it.productId,
          name: it.name,
          price: it.price,
          qty: it.qty || it.fulfilledQty || it.orderedQty || 1
        }))
      : [{ productId: products[0].id, name: products[0].name, price: products[0].price, qty: 10 }]
  );

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  let vatAmount = 0;
  let grandTotal = 0;

  if (vatType === "inclusive") {
    vatAmount = subtotal - (subtotal * 100) / 107;
    grandTotal = subtotal;
  } else if (vatType === "exclusive") {
    vatAmount = subtotal * 0.07;
    grandTotal = subtotal + vatAmount;
  } else {
    vatAmount = 0;
    grandTotal = subtotal;
  }

  const handleAddItem = () => {
    const nextProd = products[items.length % products.length];
    setItems([...items, { productId: nextProd.id, name: nextProd.name, price: nextProd.price, qty: 5 }]);
  };

  const handleRemoveItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const codePrefix = docType === 'QT' ? 'QT' : docType === 'INV' ? 'INV' : docType === 'DO' ? 'DO' : 'RC';
    const typeName =
      docType === 'QT'
        ? 'ใบเสนอราคา'
        : docType === 'INV'
        ? 'ใบวางบิล / ใบแจ้งหนี้'
        : docType === 'DO'
        ? 'ใบส่งสินค้า'
        : 'ใบเสร็จรับเงิน';

    const newDoc = {
      id: editingDoc ? editingDoc.id : `DOC-${Date.now().toString().slice(-4)}`,
      code:
        editingDoc && editingDoc.type === docType
          ? editingDoc.code
          : `${codePrefix}-2611-${Math.floor(1000 + Math.random() * 9000)}`,
      type: docType,
      typeName: typeName,
      date: editingDoc ? editingDoc.date : new Date().toISOString().slice(0, 10),
      customer: selectedCustomer,
      items: items.map((it) => ({ ...it, total: it.price * it.qty })),
      vatType: vatType,
      subtotal: subtotal,
      vatRate: vatType === 'none' ? 0 : 7,
      vatAmount: vatAmount,
      grandTotal: grandTotal,
      paymentTerms: paymentTerms,
      status: editingDoc ? editingDoc.status : docType === 'RC' ? 'เสร็จสิ้น' : 'รอจัดส่ง/รอชำระเงิน',
      fulfillmentStatus: editingDoc ? editingDoc.fulfillmentStatus : docType === 'DO' ? 'รอจัดส่ง' : 'ส่งครบแล้ว'
    };
    handleSaveDocument(newDoc);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 my-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
          <div>
            <h3 className="font-bold text-base text-slate-800">
              {editingDoc ? `แก้ไขเอกสาร (${editingDoc.code})` : "สร้างเอกสารการขายใหม่"}
            </h3>
            <p className="text-xs text-slate-400">บริษัท เจริญทรัพย์มั่งคั่ง (ภูเก็ต) • คำนวณภาษีและงวดชำระเงิน</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="bg-[#f8fafc] p-3.5 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-bold text-slate-700">เลือกประเภทเอกสารที่ต้องการสร้าง</label>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-[#e0f1fe] text-[#0077d9]">
                {docType === 'QT'
                  ? 'ใบเสนอราคา (Quotation)'
                  : docType === 'INV'
                  ? 'ใบวางบิล / ใบแจ้งหนี้ (Billing Note)'
                  : docType === 'DO'
                  ? 'ใบส่งสินค้า (Delivery Note)'
                  : 'ใบเสร็จรับเงิน (Receipt)'}
              </span>
            </div>
            <select
              value={docType}
              onChange={(e) => {
                const selected = e.target.value;
                if (selected === "INV" && !permissions.canCreateINV) {
                  showToast("❌ สิทธิ์ของคุณไม่สามารถสร้างใบวางบิล / ใบแจ้งหนี้ได้");
                  return;
                }
                setDocType(selected);
              }}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg font-semibold text-xs text-slate-800 focus:outline-none focus:border-[#0095ff] focus:ring-2 focus:ring-[#0095ff]/20 cursor-pointer"
            >
              <option value="QT">1. ใบเสนอราคา (Quotation - QT)</option>
              <option value="INV" disabled={!permissions.canCreateINV}>
                2. ใบวางบิล / ใบแจ้งหนี้ (Billing Note / Invoice - INV) {!permissions.canCreateINV ? '(เฉพาะสิทธิ์ที่ได้รับอนุญาต)' : ''}
              </option>
              <option value="DO">3. ใบส่งสินค้า (Delivery Note - DO)</option>
              <option value="RC">4. ใบเสร็จรับเงิน (Receipt - RC)</option>
            </select>
          </div>

          <div className="bg-[#f8fafc] p-3.5 rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700">ชื่อลูกค้า (Customer)</label>
              <span className="text-slate-400">เลขประจำตัวผู้เสียภาษี 13 หลัก</span>
            </div>
            <select
              value={selectedCustomer.id}
              onChange={(e) => {
                const foundCust = customers.find((c) => c.id === e.target.value);
                if (foundCust) {
                  setSelectedCustomer(foundCust);
                  if (foundCust.vatType) {
                    setVatType(foundCust.vatType);
                  }
                }
              }}
              className="w-full p-2 bg-white border border-slate-300 rounded-lg font-semibold text-slate-800 focus:outline-none focus:border-[#0095ff]"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.taxId}) - {c.vatType === 'inclusive' ? 'VAT ใน' : c.vatType === 'exclusive' ? 'VAT นอก' : 'ไม่มี VAT'}
                </option>
              ))}
            </select>
            <div className="text-[11px] text-slate-500 flex flex-wrap gap-4 pt-1">
              <span>ที่อยู่: {selectedCustomer.address}</span>
              <span>โทร: {selectedCustomer.phone}</span>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#f0f8ff] px-4 py-2.5 font-bold text-[#005fb3] border-b border-[#bae3fd] flex justify-between items-center">
              <span>รายการสินค้า (หน่วยนับ: แพ็ค เท่านั้น)</span>
              <button
                type="button"
                onClick={handleAddItem}
                className="text-xs bg-[#0095ff] text-white hover:bg-[#0077d9] px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> เพิ่มรายการ
              </button>
            </div>
            <div className="p-3 space-y-2 max-h-56 overflow-y-auto bg-white">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-50/70 p-2 rounded-lg border border-slate-200/80">
                  <div className="flex-1">
                    <select
                      value={item.productId}
                      onChange={(e) => {
                        const p = products.find((prod) => prod.id === e.target.value);
                        const newItems = [...items];
                        newItems[idx] = { ...newItems[idx], productId: p.id, name: p.name, price: p.price };
                        setItems(newItems);
                      }}
                      className="w-full p-1.5 bg-white border border-slate-300 rounded text-xs focus:outline-none focus:border-[#0095ff]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (คงเหลือ: {p.stock} แพ็ค) - ฿{p.price}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => {
                          const newItems = [...items];
                          newItems[idx].qty = Math.max(1, parseInt(e.target.value) || 1);
                          setItems(newItems);
                        }}
                        className="w-16 p-1.5 bg-white border border-slate-300 rounded text-center font-mono font-bold focus:outline-none focus:border-[#0095ff]"
                      />
                      <span className="text-[11px] text-slate-500 font-semibold">แพ็ค</span>
                    </div>
                  </div>
                  <div className="w-24 text-right font-mono font-bold text-slate-800">
                    ฿{(item.price * item.qty).toLocaleString()}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="p-1 text-slate-400 hover:text-rose-500 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#f8fafc] p-4 rounded-xl border border-slate-200/80">
            <div>
              <label className="block font-bold text-slate-700 mb-2">การคำนวณภาษีมูลค่าเพิ่ม (VAT 7%)</label>
              <select
                value={vatType}
                onChange={(e) => setVatType(e.target.value)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0095ff] mb-1.5 cursor-pointer"
              >
                <option value="inclusive">1. ราคารวม VAT 7% (Inclusive VAT)</option>
                <option value="exclusive">2. ราคาแยกนอก VAT 7% (Exclusive VAT)</option>
                <option value="none">3. ไม่คิดภาษีมูลค่าเพิ่ม (Non-VAT)</option>
              </select>
              <div className="text-[11px] text-slate-400">เลือกรูปแบบการคำนวณภาษีมูลค่าเพิ่มสำหรับเอกสารฉบับนี้</div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-2">เงื่อนไขการชำระเงินและแบ่งงวด</label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#0095ff] mb-1.5"
              >
                <option value="เครดิต 30 วัน">เครดิต 30 วัน</option>
                <option value="เครดิต 15 วัน">เครดิต 15 วัน</option>
                <option value="เก็บเงินสดปลายทาง">เก็บเงินสดปลายทาง</option>
                <option value="แบ่ง 2 งวด (มัดจำ 50%, ส่วนที่เหลือ 30 วัน)">แบ่ง 2 งวด (มัดจำ 50%, ส่วนที่เหลือ 30 วัน)</option>
                <option value="แบ่ง 3 งวด (มัดจำ 30%, ส่งของ 40%, ครบกำหนด 30%)">แบ่ง 3 งวด (มัดจำ 30%, ส่งของ 40%, ครบกำหนด 30%)</option>
              </select>
              <div className="text-[11px] text-slate-400">ระบุเงื่อนไขและงวดการชำระเงินลงในเอกสารได้ตามข้อกำหนด</div>
            </div>
          </div>

          {/* Summary Box */}
          <div className="bg-[#f0f8ff] border border-[#bae3fd] p-4 rounded-xl space-y-1.5 font-mono text-xs">
            <div className="flex justify-between text-slate-600">
              <span>รวมเป็นเงิน (Subtotal):</span>
              <span>฿{subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>ภาษีมูลค่าเพิ่ม (VAT 7%):</span>
              <span>฿{vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#0077d9] pt-1.5 border-t border-[#bae3fd]">
              <span>จำนวนเงินรวมทั้งสิ้น (Grand Total):</span>
              <span>฿{grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white font-semibold rounded-lg shadow-sm"
            >
              {editingDoc ? "บันทึกการแก้ไขเอกสาร" : "บันทึกเอกสาร"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
