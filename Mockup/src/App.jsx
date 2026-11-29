import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';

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
        <AppProvider>
          <Routes>
            {/* Public Login Route */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Routes inside MainLayout */}
            <Route path="/" element={<MainLayout />}>
              <Route index element={<OverviewPage />} />
              <Route path="sales" element={<SalesDocumentsPage />} />
              <Route path="products" element={<ProductsCategoriesPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="user-roles" element={<UserRolesPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
