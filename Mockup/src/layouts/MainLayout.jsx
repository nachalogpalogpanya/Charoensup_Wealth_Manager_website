import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Package,
  Users,
  BarChart3,
  ShieldCheck,
  Menu,
  X,
  Bell,
  Search,
  ChevronDown,
  Building2,
  ExternalLink,
  LogOut,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import CreateDocumentModal from '../components/modals/CreateDocumentModal';
import StockInModal from '../components/modals/StockInModal';
import NewProductModal from '../components/modals/NewProductModal';
import FulfillmentModal from '../components/modals/FulfillmentModal';
import PrintDocumentModal from '../components/modals/PrintDocumentModal';

const navigationItems = [
  {
    path: '/',
    label: 'Overview',
    subLabel: 'ภาพรวมระบบ',
    icon: LayoutDashboard,
    badge: null,
  },
  {
    path: '/sales',
    label: 'เอกสารการขาย',
    subLabel: 'ใบเสนอราคา, ใบแจ้งหนี้',
    icon: FileText,
    badge: 'ใหม่',
  },
  {
    path: '/products',
    label: 'สินค้าและหมวดหมู่',
    subLabel: 'สต็อก, หมวดหมู่',
    icon: Package,
    badge: null,
  },
  {
    path: '/customers',
    label: 'ลูกค้า',
    subLabel: 'ข้อมูลและการติดต่อ',
    icon: Users,
    badge: null,
  },
  {
    path: '/reports',
    label: 'รายงานผล',
    subLabel: 'วิเคราะห์และสถิติ',
    icon: BarChart3,
    badge: null,
  },
  {
    path: '/user-roles',
    label: 'สิทธิ์ผู้ใช้บัญชี',
    subLabel: 'บทบาทและการเข้าถึง',
    icon: ShieldCheck,
    badge: null,
  },
];

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const {
    showNewDocModal, setShowNewDocModal,
    editingDoc, setEditingDoc,
    showStockInModal, setShowStockInModal,
    showNewProductModal, setShowNewProductModal,
    showFulfillmentModal, setShowFulfillmentModal,
    showPrintDocModal, setShowPrintDocModal,
    toastMessage,
    handleSaveDocument,
  } = useApp();

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row text-slate-800 font-sans">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 leading-tight text-base tracking-tight">
                Charoensup
              </div>
              <div className="text-[11px] text-blue-600 font-medium">Wealth Manager</div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            เมนูหลัก
          </div>

          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-5 h-5 transition-transform group-hover:scale-105 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  <div>
                    <div className="leading-snug">{item.label}</div>
                    <div
                      className={`text-[11px] ${
                        isActive ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {item.subLabel}
                    </div>
                  </div>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-blue-50 text-blue-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* User Card at bottom of sidebar */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-9 h-9 shrink-0 rounded-full ${currentUser?.avatarBg || 'bg-blue-600 text-white'} flex items-center justify-center font-bold text-xs shadow-sm`}>
                {currentUser?.initials || 'CS'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-800 truncate">{currentUser?.name}</div>
                <div className="text-[11px] text-blue-600 font-medium truncate">{currentUser?.roleName}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="ออกจากระบบ"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-slate-400 text-xs bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <Search className="w-3.5 h-3.5" />
              <span>ค้นหาในระบบ... (Ctrl + K)</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full"></span>
            </button>

            <div className="h-5 w-px bg-slate-200 mx-1"></div>

            <div className="flex items-center gap-2 p-1.5 rounded-lg">
              <div className={`w-8 h-8 rounded-full ${currentUser?.avatarBg || 'bg-slate-900 text-white'} flex items-center justify-center text-xs font-semibold`}>
                {currentUser?.initials || 'CS'}
              </div>
              <div className="hidden sm:block text-left">
                <span className="block text-xs font-semibold text-slate-700 leading-tight">{currentUser?.name}</span>
                <span className="block text-[10px] text-slate-400">{currentUser?.roleName}</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg border border-slate-200 transition cursor-pointer"
              title="ออกจากระบบ"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-600" />
              <span className="hidden sm:inline">ออกจากระบบ</span>
            </button>
          </div>
        </header>

        {/* Content View */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="py-4 px-8 border-t border-slate-200 text-center text-xs text-slate-400 bg-white">
          Charoensup Wealth Manager &copy; {new Date().getFullYear()} — Mockup Front-end React
        </footer>
      </div>
    </div>

    {/* ── Modals (rendered at root level, controlled via AppContext) ── */}
    {(showNewDocModal || editingDoc) && (
      <CreateDocumentModal
        isOpen={!!(showNewDocModal || editingDoc)}
        editingDoc={editingDoc}
        onClose={() => { setShowNewDocModal(false); setEditingDoc(null); }}
        onSave={handleSaveDocument}
      />
    )}
    {showStockInModal && (
      <StockInModal onClose={() => setShowStockInModal(false)} />
    )}
    {showNewProductModal && (
      <NewProductModal onClose={() => setShowNewProductModal(false)} />
    )}
    {showFulfillmentModal && (
      <FulfillmentModal
        doc={showFulfillmentModal}
        onClose={() => setShowFulfillmentModal(null)}
      />
    )}
    {showPrintDocModal && (
      <PrintDocumentModal
        doc={showPrintDocModal}
        onClose={() => setShowPrintDocModal(null)}
      />
    )}

    {/* ── Toast Notification ── */}
    {toastMessage && (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-slate-900 text-white text-sm font-medium shadow-2xl animate-fade-in">
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>{toastMessage}</span>
      </div>
    )}
  </>
  );
}
