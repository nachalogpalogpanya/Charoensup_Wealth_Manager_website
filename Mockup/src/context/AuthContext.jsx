import React, { createContext, useContext, useState, useEffect } from 'react';

export const MOCK_USERS = [
  {
    username: 'admin',
    password: 'password123',
    role: 'admin',
    roleName: 'ผู้ดูแลระบบ (Admin)',
    name: 'สมชาย เจริญทรัพย์',
    email: 'admin@charoensup.co',
    badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
    avatarBg: 'bg-blue-600 text-white',
    initials: 'AD',
    department: 'ฝ่ายบริหารระบบ / IT',
    permissions: ['เข้าถึงทุกหน้าในระบบ', 'จัดการเอกสารและการขาย', 'จัดการคลังและสินค้า', 'จัดการบัญชีและรายงาน', 'จัดการสิทธิ์ผู้ใช้งาน']
  },
  {
    username: 'sales',
    password: 'password123',
    role: 'sales',
    roleName: 'แผนกขาย (Sales)',
    name: 'วิภา ยอดขายดี',
    email: 'sales@charoensup.co',
    badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    avatarBg: 'bg-emerald-600 text-white',
    initials: 'SL',
    department: 'ฝ่ายขายและการตลาด',
    permissions: ['จัดการใบเสนอราคาและใบแจ้งหนี้', 'จัดการข้อมูลลูกค้าและการติดต่อ', 'ตรวจสอบสต็อกสินค้า', 'ดูรายงานยอดขาย']
  },
  {
    username: 'warehouse',
    password: 'password123',
    role: 'warehouse',
    roleName: 'แผนกคลัง (Warehouse)',
    name: 'สมศักดิ์ สต็อกมั่นคง',
    email: 'warehouse@charoensup.co',
    badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
    avatarBg: 'bg-amber-600 text-white',
    initials: 'WH',
    department: 'ฝ่ายคลังสินค้าและโลจิสติกส์',
    permissions: ['จัดการสินค้าและหมวดหมู่', 'ตรวจนับและอัปเดตสต็อก', 'บันทึกการรับเข้า-เบิกออกสินค้า', 'ติดตามสถานะสินค้าคงคลัง']
  },
  {
    username: 'accounting',
    password: 'password123',
    role: 'accounting',
    roleName: 'แผนกบัญชี (Accounting)',
    name: 'พรทิพย์ บัญชีรอบคอบ',
    email: 'accounting@charoensup.co',
    badgeColor: 'bg-purple-100 text-purple-700 border-purple-200',
    avatarBg: 'bg-purple-600 text-white',
    initials: 'AC',
    department: 'ฝ่ายการเงินและบัญชี',
    permissions: ['ตรวจสอบเอกสารการขายและการชำระเงิน', 'ดูและออกรายงานผลประกอบการ', 'วิเคราะห์สถิติรายรับ-รายจ่าย', 'จัดการข้อมูลภาษีและใบเสร็จ']
  }
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('charoensup_auth_user');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    // Default logged in as admin if none, or null if strictly login first
    return MOCK_USERS[0];
  });

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('charoensup_auth_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('charoensup_auth_user');
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  const login = (username, password) => {
    const cleanUsername = (username || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!cleanUsername) {
      return { success: false, message: 'กรุณากรอก Username' };
    }
    if (!cleanPassword) {
      return { success: false, message: 'กรุณากรอก Password' };
    }

    // Match preset mock user
    let user = MOCK_USERS.find(
      (u) => u.username.toLowerCase() === cleanUsername
    );

    // If not exact match, infer role by keywords or default
    if (!user) {
      if (cleanUsername.includes('sale')) {
        user = { ...MOCK_USERS[1], username: cleanUsername, name: cleanUsername };
      } else if (cleanUsername.includes('ware') || cleanUsername.includes('stock') || cleanUsername.includes('คลัง')) {
        user = { ...MOCK_USERS[2], username: cleanUsername, name: cleanUsername };
      } else if (cleanUsername.includes('acc') || cleanUsername.includes('บัญชี')) {
        user = { ...MOCK_USERS[3], username: cleanUsername, name: cleanUsername };
      } else {
        // default to custom admin role
        user = {
          ...MOCK_USERS[0],
          username: cleanUsername,
          name: cleanUsername,
          email: `${cleanUsername}@charoensup.co`,
        };
      }
    }

    setCurrentUser(user);
    return { success: true, user };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('charoensup_auth_user');
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, roles: MOCK_USERS }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
