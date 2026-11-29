import React, { useState, useEffect } from 'react';
import {
  Plus,
  Printer,
  Truck,
  MoreVertical,
  FileText,
  Edit2,
  Ban,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SalesDocumentsPage() {
  const {
    documents,
    permissions,
    showToast,
    setShowNewDocModal,
    setEditingDoc,
    setShowPrintDocModal,
    setShowFulfillmentModal,
    handleDeleteDocument,
    handleCancelDocument,
    setDocuments
  } = useApp();

  const [filterType, setFilterType] = useState('QT');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [deleteConfirmDoc, setDeleteConfirmDoc] = useState(null);

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const filteredDocs = documents.filter((d) => d.type === filterType);

  const handleConvertNextDoc = (doc) => {
    if (doc.type === 'QT') {
      if (!permissions.canCreateINV) {
        showToast('❌ สิทธิ์ของคุณไม่สามารถสร้างใบวางบิลได้');
        return;
      }
      const newInv = {
        ...doc,
        id: `DOC-${Date.now().toString().slice(-4)}`,
        code: `INV-2611-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'INV',
        typeName: 'ใบวางบิล / ใบแจ้งหนี้',
        date: new Date().toISOString().slice(0, 10),
        status: 'รอชำระเงิน'
      };
      setDocuments([newInv, ...documents]);
      setFilterType('INV');
      showToast(`สร้างใบวางบิล ${newInv.code} จาก ${doc.code} เรียบร้อยแล้ว`);
    } else if (doc.type === 'INV') {
      const newDo = {
        ...doc,
        id: `DOC-${Date.now().toString().slice(-4)}`,
        code: `DO-2611-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'DO',
        typeName: 'ใบส่งสินค้า',
        date: new Date().toISOString().slice(0, 10),
        status: 'รอจัดส่ง',
        fulfillmentStatus: 'รอส่งมอบ'
      };
      setDocuments([newDo, ...documents]);
      setFilterType('DO');
      showToast(`สร้างใบส่งสินค้า ${newDo.code} จาก ${doc.code} เรียบร้อยแล้ว`);
    } else if (doc.type === 'DO') {
      const newRc = {
        ...doc,
        id: `DOC-${Date.now().toString().slice(-4)}`,
        code: `RC-2611-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'RC',
        typeName: 'ใบเสร็จรับเงิน',
        date: new Date().toISOString().slice(0, 10),
        status: 'เสร็จสิ้น'
      };
      setDocuments([newRc, ...documents]);
      setFilterType('RC');
      showToast(`สร้างใบเสร็จรับเงิน ${newRc.code} จาก ${doc.code} เรียบร้อยแล้ว`);
    } else if (doc.type === 'RC') {
      setShowPrintDocModal(doc);
    }
  };

  const getNextActionLabel = (type) => {
    if (type === 'QT') return 'สร้างใบวางบิล (INV)';
    if (type === 'INV') return 'สร้างใบส่งสินค้า (DO)';
    if (type === 'DO') return 'สร้างใบเสร็จรับเงิน (RC)';
    return 'พิมพ์ใบเสร็จ / ดูตัวอย่าง';
  };

  return (
    <div className="space-y-5">
      {/* Delete Confirmation Modal */}
      {deleteConfirmDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-base text-slate-800">ยืนยันการลบเอกสาร</h3>
            <p className="text-xs text-slate-600">
              คุณแน่ใจหรือไม่ว่าต้องการลบเอกสาร <strong>{deleteConfirmDoc.code}</strong> (
              {deleteConfirmDoc.customer.name}) ออกจากระบบ?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmDoc(null)}
                className="px-4 py-2 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  handleDeleteDocument(deleteConfirmDoc.id);
                  setDeleteConfirmDoc(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold"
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
          <h2 className="text-lg font-bold text-slate-800">เอกสารการขายและบัญชี</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            วงจรเอกสารการขาย: ใบเสนอราคา (QT) ➔ ใบวางบิล (INV) ➔ ใบส่งสินค้า (DO) ➔ ใบเสร็จ (RC)
          </p>
        </div>
        <div>
          <button
            onClick={() => setShowNewDocModal(true)}
            className="px-4 py-2 bg-[#0095ff] hover:bg-[#0077d9] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ออกเอกสารใหม่
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-5 pt-3 overflow-x-auto">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setFilterType('QT')}
            className={`pb-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              filterType === 'QT' ? 'border-[#0095ff] text-[#0095ff]' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>ใบเสนอราคา (Quotation)</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                filterType === 'QT' ? 'bg-[#e0f1fe] text-[#0077d9]' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {documents.filter((d) => d.type === 'QT').length}
            </span>
          </button>
          <button
            onClick={() => setFilterType('INV')}
            className={`pb-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              filterType === 'INV' ? 'border-[#0095ff] text-[#0095ff]' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>ใบวางบิล / ใบแจ้งหนี้ (Billing Note)</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                filterType === 'INV' ? 'bg-[#e0f1fe] text-[#0077d9]' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {documents.filter((d) => d.type === 'INV').length}
            </span>
          </button>
          <button
            onClick={() => setFilterType('DO')}
            className={`pb-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              filterType === 'DO' ? 'border-[#0095ff] text-[#0095ff]' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>ใบส่งสินค้า (Delivery Note)</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                filterType === 'DO' ? 'bg-[#e0f1fe] text-[#0077d9]' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {documents.filter((d) => d.type === 'DO').length}
            </span>
          </button>
          <button
            onClick={() => setFilterType('RC')}
            className={`pb-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              filterType === 'RC' ? 'border-[#0095ff] text-[#0095ff]' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>ใบเสร็จรับเงิน (Receipt)</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                filterType === 'RC' ? 'bg-[#e0f1fe] text-[#0077d9]' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {documents.filter((d) => d.type === 'RC').length}
            </span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[260px]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f8fafc] text-slate-500 text-xs font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">เลขที่เอกสาร</th>
                <th className="px-4 py-3.5 whitespace-nowrap">ประเภท</th>
                <th className="px-4 py-3.5 whitespace-nowrap">วันที่</th>
                <th className="px-4 py-3.5">ลูกค้า</th>
                <th className="px-4 py-3.5 whitespace-nowrap">รูปแบบ VAT 7%</th>
                <th className="px-4 py-3.5">เงื่อนไขชำระเงิน</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">ยอดรวมสุทธิ</th>
                <th className="px-4 py-3.5 text-center whitespace-nowrap">สถานะ</th>
                <th className="px-4 py-3.5 text-center whitespace-nowrap">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-5 py-10 text-center text-slate-400">
                    ยังไม่มีรายการเอกสารในหมวดนี้
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => {
                  const isCancelled = doc.status === 'ยกเลิกเอกสาร';
                  const isMenuOpen = openMenuId === doc.id;
                  return (
                    <tr
                      key={doc.id}
                      className={`hover:bg-[#f0f8ff]/40 transition-colors ${
                        isCancelled ? 'opacity-60 bg-slate-50/50' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#0077d9] whitespace-nowrap">
                        {doc.code}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                            doc.type === 'QT'
                              ? 'bg-amber-100 text-amber-800'
                              : doc.type === 'INV'
                              ? 'bg-[#e0f1fe] text-[#0077d9]'
                              : doc.type === 'DO'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {doc.typeName}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">{doc.date}</td>
                      <td className="px-4 py-3.5 font-medium text-slate-800">{doc.customer.name}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                          {doc.vatType === 'inclusive'
                            ? 'ราคารวม VAT 7%'
                            : doc.vatType === 'exclusive'
                            ? 'ราคาแยกนอก VAT 7%'
                            : 'ไม่คิด VAT'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">{doc.paymentTerms}</td>
                      <td className="px-4 py-3.5 text-right font-bold text-slate-800 font-mono text-sm whitespace-nowrap">
                        ฿{doc.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={`font-semibold px-2.5 py-1 rounded-full text-[10px] ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-700'
                              : doc.status === 'เสร็จสิ้น'
                              ? 'bg-emerald-100 text-emerald-700'
                              : doc.status.includes('ขาดส่ง') || doc.status.includes('เท่าที่มี')
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#e0f1fe] text-[#0077d9]'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-1 relative">
                          <button
                            onClick={() => setShowPrintDocModal(doc)}
                            title="พิมพ์ / ดูตัวอย่างเอกสาร"
                            className="p-1.5 bg-white hover:bg-[#f0f8ff] text-slate-600 hover:text-[#0095ff] border border-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {doc.type === 'DO' && !isCancelled && (
                            <button
                              onClick={() => setShowFulfillmentModal(doc)}
                              title="ยืนยันการจัดส่งสินค้า"
                              className="p-1.5 bg-[#f0f8ff] hover:bg-[#e0f1fe] text-[#0077d9] rounded-lg border border-[#bae3fd] transition-colors cursor-pointer"
                            >
                              <Truck className="w-4 h-4" />
                            </button>
                          )}

                          <div className="relative" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => setOpenMenuId(isMenuOpen ? null : doc.id)}
                              title="ตัวเลือกเพิ่มเติม"
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                isMenuOpen
                                  ? 'bg-[#0095ff] text-white border-[#0095ff]'
                                  : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {isMenuOpen && (
                              <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-40 text-left">
                                {!isCancelled && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      handleConvertNextDoc(doc);
                                    }}
                                    className="w-full px-3.5 py-2 text-xs font-semibold text-[#0077d9] hover:bg-[#f0f8ff] flex items-center gap-2 transition-colors cursor-pointer"
                                  >
                                    <FileText className="w-4 h-4 text-[#0095ff] shrink-0" />
                                    <span>{getNextActionLabel(doc.type)}</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setEditingDoc(doc);
                                  }}
                                  className="w-full px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  <Edit2 className="w-4 h-4 text-slate-500 shrink-0" />
                                  <span>แก้ไข</span>
                                </button>

                                {!isCancelled && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      handleCancelDocument(doc);
                                    }}
                                    className="w-full px-3.5 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50 flex items-center gap-2 transition-colors cursor-pointer"
                                  >
                                    <Ban className="w-4 h-4 text-amber-600 shrink-0" />
                                    <span>ยกเลิก</span>
                                  </button>
                                )}

                                <div className="my-1 border-t border-slate-100"></div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDeleteConfirmDoc(doc);
                                  }}
                                  className="w-full px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4 text-rose-500 shrink-0" />
                                  <span>ลบ</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
