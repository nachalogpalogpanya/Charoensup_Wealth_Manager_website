import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import { AuthProvider } from './context/AuthContext';

// Pages
import OverviewPage from './pages/overview';
import SalesDocumentsPage from './pages/sales';
import ProductsCategoriesPage from './pages/products';
import CustomersPage from './pages/customers';
import ReportsPage from './pages/reports';
import UserRolesPage from './pages/user-roles';
import LoginPage from './pages/login';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Login Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route path="/" element={<MainLayout />}>
            {/* 1. Overview */}
            <Route index element={<OverviewPage />} />
            
            {/* 2. เอกสารการขาย */}
            <Route path="sales" element={<SalesDocumentsPage />} />
            
            {/* 3. สินค้าและหมวดหมู่ */}
            <Route path="products" element={<ProductsCategoriesPage />} />
            
            {/* 4. ลูกค้า */}
            <Route path="customers" element={<CustomersPage />} />
            
            {/* 5. รายงานผล */}
            <Route path="reports" element={<ReportsPage />} />
            
            {/* 6. สิทธิ์ผู้ใช้บัญชี */}
            <Route path="user-roles" element={<UserRolesPage />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
