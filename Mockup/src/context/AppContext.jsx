import React, { createContext, useContext, useState, useMemo } from 'react';
import {
  INITIAL_PRODUCTS,
  INITIAL_CUSTOMERS,
  INITIAL_DOCUMENTS,
  INITIAL_STOCK_LOGS,
  INITIAL_CATEGORIES,
  ROLE_PERMISSIONS,
  INITIAL_ACCOUNTS
} from '../data/mockData';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { currentUser } = useAuth();

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [stockLogs, setStockLogs] = useState(INITIAL_STOCK_LOGS);
  const [categories] = useState(INITIAL_CATEGORIES);

  // Modals
  const [showNewDocModal, setShowNewDocModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [showNewProductModal, setShowNewProductModal] = useState(false);
  const [showFulfillmentModal, setShowFulfillmentModal] = useState(null);
  const [showPrintDocModal, setShowPrintDocModal] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const currentRole = currentUser ? currentUser.role : 'admin';
  const permissions = ROLE_PERMISSIONS[currentRole] || ROLE_PERMISSIONS.admin;

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const lowStockCount = useMemo(() => {
    return products.filter((p) => p.stock <= p.minStock).length;
  }, [products]);

  // Operations
  const handleSaveDocument = (savedDoc) => {
    if (editingDoc) {
      setDocuments(documents.map((d) => (d.id === savedDoc.id ? savedDoc : d)));
      setEditingDoc(null);
      showToast(`แก้ไขเอกสาร ${savedDoc.code} เรียบร้อยแล้ว`);
    } else {
      setDocuments([savedDoc, ...documents]);
      setShowNewDocModal(false);
      showToast(`บันทึกเอกสาร ${savedDoc.code} เรียบร้อยแล้ว`);
    }
  };

  const handleDeleteDocument = (id) => {
    setDocuments(documents.filter((d) => d.id !== id));
    showToast('ลบรายการเอกสารเรียบร้อยแล้ว');
  };

  const handleCancelDocument = (doc) => {
    setDocuments(documents.map((d) => (d.id === doc.id ? { ...d, status: 'ยกเลิกเอกสาร' } : d)));
    showToast(`ยกเลิกเอกสาร ${doc.code} เรียบร้อยแล้ว`);
  };

  const handleStockIn = (logData) => {
    setProducts(
      products.map((p) => {
        if (p.id === logData.productId) {
          return { ...p, stock: Math.max(0, p.stock + logData.qty) };
        }
        return p;
      })
    );
    setStockLogs([
      {
        id: `L${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().replace('T', ' ').slice(0, 16),
        ...logData
      },
      ...stockLogs
    ]);
    setShowStockInModal(false);
    showToast(`บันทึกการปรับปรุงสต็อก (${logData.qty > 0 ? '+' : ''}${logData.qty} แพ็ค) เรียบร้อย`);
  };

  const handleAddProduct = (newProd) => {
    setProducts([...products, newProd]);
    setShowNewProductModal(false);
    showToast(`เพิ่มสินค้า ${newProd.name} (หน่วยแพ็ค) สำเร็จ`);
  };

  const handleDeleteProduct = (id) => {
    setProducts(products.filter((p) => p.id !== id));
    showToast('ลบรายการสินค้าเรียบร้อย');
  };

  const handleSaveCustomer = (custData) => {
    const existing = customers.find((c) => c.id === custData.id);
    if (existing) {
      setCustomers(customers.map((c) => (c.id === custData.id ? custData : c)));
      showToast(`บันทึกการแก้ไขข้อมูล ${custData.name} เรียบร้อยแล้ว`);
    } else {
      setCustomers([...customers, custData]);
      showToast(`เพิ่มลูกค้า ${custData.name} เรียบร้อยแล้ว`);
    }
  };

  const handleDeleteCustomer = (id) => {
    setCustomers(customers.filter((c) => c.id !== id));
    showToast('ลบข้อมูลลูกค้าเรียบร้อย');
  };

  const handleConfirmFulfillment = (updatedDoc, deductedItems) => {
    setDocuments(documents.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
    setProducts(
      products.map((p) => {
        const deduct = deductedItems.find((di) => di.productId === p.id);
        if (deduct) {
          return { ...p, stock: Math.max(0, p.stock - deduct.fulfilledQty) };
        }
        return p;
      })
    );
    setShowFulfillmentModal(null);
    showToast(`บันทึกการยืนยันจัดส่งสำหรับเอกสาร ${updatedDoc.code} เรียบร้อย`);
  };

  return (
    <AppContext.Provider
      value={{
        products,
        setProducts,
        customers,
        setCustomers,
        documents,
        setDocuments,
        stockLogs,
        setStockLogs,
        categories,
        lowStockCount,
        permissions,
        accounts: INITIAL_ACCOUNTS,
        toastMessage,
        showToast,
        // Modals state
        showNewDocModal,
        setShowNewDocModal,
        editingDoc,
        setEditingDoc,
        showStockInModal,
        setShowStockInModal,
        showNewProductModal,
        setShowNewProductModal,
        showFulfillmentModal,
        setShowFulfillmentModal,
        showPrintDocModal,
        setShowPrintDocModal,
        // Actions
        handleSaveDocument,
        handleDeleteDocument,
        handleCancelDocument,
        handleStockIn,
        handleAddProduct,
        handleDeleteProduct,
        handleSaveCustomer,
        handleDeleteCustomer,
        handleConfirmFulfillment
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
