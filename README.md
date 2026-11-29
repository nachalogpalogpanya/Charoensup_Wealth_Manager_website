# Charoensup Wealth Manager - Front-end React Mockup

โปรเจกต์ Mockup Front-end สำหรับระบบ **Charoensup Wealth Manager** พัฒนาด้วย React (Vite) + Tailwind CSS + Lucide Icons และ React Router

---

## 📁 โครงสร้างโฟลเดอร์ของหน้าเพจ (7 หน้าแยกโฟลเดอร์)

```text
src/
├── layouts/
│   └── MainLayout.jsx           # Layout หลักพร้อม Sidebar และ Navbar
├── context/
│   └── AuthContext.jsx          # จัดการข้อมูลการ Login และระบบ 4 Roles
├── pages/
│   ├── login/                   # หน้า Login (Username & Password)
│   │   ├── LoginPage.jsx
│   │   └── index.js
│   ├── overview/                # 1. Overview (ภาพรวม)
│   │   ├── OverviewPage.jsx
│   │   └── index.js
│   ├── sales/                   # 2. เอกสารการขาย
│   │   ├── SalesDocumentsPage.jsx
│   │   └── index.js
│   ├── products/                # 3. สินค้าและหมวดหมู่
│   │   ├── ProductsCategoriesPage.jsx
│   │   └── index.js
│   ├── customers/               # 4. ลูกค้า
│   │   ├── CustomersPage.jsx
│   │   └── index.js
│   ├── reports/                 # 5. รายงานผล
│   │   ├── ReportsPage.jsx
│   │   └── index.js
│   └── user-roles/              # 6. สิทธิ์ผู้ใช้บัญชี
│       ├── UserRolesPage.jsx
│       └── index.js
├── App.jsx                      # จัดการ Routing ทุกหน้า
├── main.jsx                     # Entry Point
└── index.css                    # Tailwind CSS Configuration
```

---

## 🚀 วิธีเปิดใช้งาน (Run Development Server)

1. เปิด Terminal ในโฟลเดอร์นี้
2. เริ่มเซิร์ฟเวอร์ทดสอบด้วยคำสั่ง:
   ```bash
   npm run dev
   ```
3. เปิดเบราว์เซอร์ไปที่ลิงก์ที่แสดงใน Terminal (เช่น `http://localhost:5173/`)

---

## 🛠️ รายการ Route ของแต่ละหน้า

| หัวข้อ | Path Route | โฟลเดอร์ Component | รายละเอียด |
| :--- | :--- | :--- | :--- |
| **Login** | `/login` | `src/pages/login/` | หน้าเข้าสู่ระบบ (Username & Password) รองรับ 4 Roles |
| **1. Overview** | `/` | `src/pages/overview/` | ภาพรวมระบบ |
| **2. เอกสารการขาย** | `/sales` | `src/pages/sales/` | ใบเสนอราคา, ใบแจ้งหนี้ |
| **3. สินค้าและหมวดหมู่** | `/products` | `src/pages/products/` | สินค้าและสต็อกสินค้า |
| **4. ลูกค้า** | `/customers` | `src/pages/customers/` | ข้อมูลลูกค้าและการติดต่อ |
| **5. รายงานผล** | `/reports` | `src/pages/reports/` | สรุปวิเคราะห์และสถิติ |
| **6. สิทธิ์ผู้ใช้บัญชี** | `/user-roles` | `src/pages/user-roles/` | รายละเอียดสิทธิ์ 4 บทบาท |

### 👥 สิทธิ์ผู้ใช้งานทั้ง 4 บทบาท (4 Roles)
1. **admin**: ผู้ดูแลระบบ (Username: `admin`, Password: `password123`)
2. **แผนกขาย**: แผนกขาย (Username: `sales`, Password: `password123`)
3. **แผนกคลัง**: แผนกคลัง (Username: `warehouse`, Password: `password123`)
4. **แผนกบัญชี**: แผนกบัญชี (Username: `accounting`, Password: `password123`)
