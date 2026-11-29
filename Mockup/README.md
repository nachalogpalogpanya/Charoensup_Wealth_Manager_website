# 🏢 Charoensup Wealth Manager — Web Application

ระบบบริหารจัดการธุรกิจ **Charoensup Wealth Manager** (Front-end Web Mockup) พัฒนาด้วย **React 19**, **Vite**, **Tailwind CSS v4**, **React Router v7** และ **Lucide React** ออกแบบมาเพื่อจำลองหน้าจอการทำงานจริงสำหรับการบริหารงานขาย, สินค้าคงคลัง, ข้อมูลลูกค้า, รายงานสถิติ และการจัดการสิทธิ์ผู้ใช้ตามแผนก

---

## 📑 สารบัญ
- [✨ จุดเด่นของระบบ](#-จุดเด่นของระบบ)
- [🛠️ เทคโนโลยีที่ใช้ (Tech Stack)](#️-เทคโนโลยีที่ใช้-tech-stack)
- [📁 โครงสร้างโปรเจกต์ (Project Structure)](#-โครงสร้างโปรเจกต์-project-structure)
- [👥 ระบบสิทธิ์ผู้ใช้งาน (4 Roles)](#-ระบบสิทธิ์ผู้ใช้งาน-4-roles)
- [🗺️ รายการหน้าและ Route ในระบบ](#️-รายการหน้าและ-route-ในระบบ)
- [🚀 วิธีติดตั้งและเปิดใช้งาน (Getting Started)](#-วิธีติดตั้งและเปิดใช้งาน-getting-started)
- [🧪 คำแนะนำสำหรับการทดสอบ Mockup](#-คำแนะนำสำหรับการทดสอบ-mockup)

---

## ✨ จุดเด่นของระบบ
- **Modern & Responsive UI**: ดีไซน์หน้าจอทันสมัย คลีน สวยงาม รองรับทั้งหน้าจอเดสก์ท็อปและอุปกรณ์มือถือ
- **Role-Based Authentication (4 Roles)**: จำลองระบบตรวจสอบสิทธิ์และแยกบทบาทผู้ใช้งานออกเป็น 4 แผนกหลัก
- **Mockup Quick Access**: หน้าเข้าสู่ระบบมีปุ่มลัดเลือกเข้าใช้งานตามบทบาทได้ทันทีในคลิกเดียว เพื่อความสะดวกรวดเร็วในการนำเสนอและทดสอบ
- **Full Navigation Layout**: เมนูหลัก Sidebar แบบพับเก็บได้บนมือถือ พร้อมแถบ Navbar แสดงข้อมูลผู้ใช้และปุ่มออกจากระบบ (Logout)
- **Modular Component Architecture**: แยกโฟลเดอร์ของแต่ละหน้าอย่างชัดเจน ง่ายต่อการต่อยอดและเชื่อมต่อ Backend API ในอนาคต

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

| หมวดหมู่ | เทคโนโลยี / เครื่องมือ | เวอร์ชั่น |
| :--- | :--- | :--- |
| **Frontend Framework** | React | `^19.3.1` |
| **Build Tool & Dev Server** | Vite | `^8.4.0` |
| **Styling** | Tailwind CSS (Vite Plugin) | `^4.3.5` |
| **Routing** | React Router DOM | `^7.18.7` |
| **Icons** | Lucide React | `^1.83.0` |
| **Linter** | Oxlint | `^1.94.0` |

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```text
Charoensup_Wealth_Manager_website/
├── public/                      # Static Assets (favicon, icons)
├── src/
│   ├── assets/                  # รูปภาพและ SVG ประกอบ
│   ├── context/
│   │   └── AuthContext.jsx      # จัดการ State การล็อกอิน, ข้อมูล Session, และระบบ 4 Roles
│   ├── layouts/
│   │   └── MainLayout.jsx       # Layout หลัก (Sidebar, Top Navbar, User Profile, Footer)
│   ├── pages/                   # หน้าเพจแต่ละโมดูล (แยกโฟลเดอร์)
│   │   ├── login/               # หน้าเข้าสู่ระบบ (Login) พร้อม Mockup Quick Access
│   │   │   ├── LoginPage.jsx
│   │   │   └── index.js
│   │   ├── overview/            # 1. Overview (ภาพรวมระบบ)
│   │   │   ├── OverviewPage.jsx
│   │   │   └── index.js
│   │   ├── sales/               # 2. เอกสารการขาย (Sales Documents)
│   │   │   ├── SalesDocumentsPage.jsx
│   │   │   └── index.js
│   │   ├── products/            # 3. สินค้าและหมวดหมู่ (Products & Categories)
│   │   │   ├── ProductsCategoriesPage.jsx
│   │   │   └── index.js
│   │   ├── customers/           # 4. ข้อมูลลูกค้า (Customers)
│   │   │   ├── CustomersPage.jsx
│   │   │   └── index.js
│   │   ├── reports/             # 5. รายงานผลและสถิติ (Reports & Analytics)
│   │   │   ├── ReportsPage.jsx
│   │   │   └── index.js
│   │   └── user-roles/          # 6. สิทธิ์ผู้ใช้บัญชี (User Roles & Permissions)
│   │       ├── UserRolesPage.jsx
│   │       └── index.js
│   ├── App.jsx                  # กำหนด Route หลักและครอบ AuthProvider
│   ├── main.jsx                 # จุดเริ่มต้นของ React Application
│   └── index.css                # การกำหนดค่า Tailwind CSS
├── .gitignore                   # ตั้งค่าไฟล์ที่ไม่นำขึ้น Git
├── package.json                 # รายการ Dependencies และ Scripts
└── vite.config.js               # การตั้งค่า Vite
```

---

## 👥 ระบบสิทธิ์ผู้ใช้งาน (4 Roles)

ระบบจำลองบทบาทผู้ใช้งานไว้ 4 แผนก ซึ่งสามารถสลับเข้าใช้งานได้ทันทีในหน้า Login หรือหน้าสิทธิ์ผู้ใช้งาน:

| ลำดับ | บทบาท (Role Key) | ชื่อบทบาท | Username | Password ตัวอย่าง | ขอบเขตสิทธิ์ความรับผิดชอบ |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | `admin` | **ผู้ดูแลระบบ (Admin)** | `admin` | `password123` | สิทธิ์สูงสุด ดูแลและจัดการข้อมูลได้ทุกโมดูลในระบบ |
| **2** | `sales` | **แผนกขาย (Sales)** | `sales` | `password123` | จัดการเอกสารการขาย ใบเสนอราคา ใบแจ้งหนี้ และข้อมูลลูกค้า |
| **3** | `warehouse` | **แผนกคลัง (Warehouse)** | `warehouse` | `password123` | จัดการสต็อกสินค้า ตรวจนับสินค้าคงคลัง และจัดการหมวดหมู่สินค้า |
| **4** | `accounting` | **แผนกบัญชี (Accounting)** | `accounting` | `password123` | ตรวจสอบเอกสารรับเงิน รายงานผลประกอบการ รายรับ-รายจ่าย ภาษี |

---

## 🗺️ รายการหน้าและ Route ในระบบ

| ลำดับ | เมนู / โมดูล | Path Route | โฟลเดอร์ Component | คำอธิบาย |
| :---: | :--- | :--- | :--- | :--- |
| — | **เข้าสู่ระบบ (Login)** | `/login` | `src/pages/login/` | หน้า Login พร้อมโลโก้แบรนด์ และปุ่มลัด Mockup Quick Login |
| **1** | **Overview** | `/` | `src/pages/overview/` | แดชบอร์ดแสดงภาพรวมและสถานะการดำเนินงาน |
| **2** | **เอกสารการขาย** | `/sales` | `src/pages/sales/` | รายการเอกสารการขาย, ใบเสนอราคา, ใบแจ้งหนี้ |
| **3** | **สินค้าและหมวดหมู่** | `/products` | `src/pages/products/` | รายการสินค้า, ข้อมูลสต็อกคงเหลือ, หมวดหมู่สินค้า |
| **4** | **ลูกค้า** | `/customers` | `src/pages/customers/` | ฐานข้อมูลลูกค้า, รายละเอียดการติดต่อ, ประวัติการซื้อ |
| **5** | **รายงานผล** | `/reports` | `src/pages/reports/` | รายงานวิเคราะห์ยอดขาย, สถิติทางการเงิน, กราฟสรุปผล |
| **6** | **สิทธิ์ผู้ใช้บัญชี** | `/user-roles` | `src/pages/user-roles/` | หน้ารายละเอียดสิทธิ์การเข้าถึงของทั้ง 4 แผนก |

---

## 🚀 วิธีติดตั้งและเปิดใช้งาน (Getting Started)

### 1. ความต้องการของระบบ (Prerequisites)
- [Node.js](https://nodejs.org/) (แนะนำเวอร์ชั่น 18.x หรือใหม่กว่า)
- npm, pnpm หรือ yarn

### 2. ขั้นตอนการรันโปรเจกต์

1. **เปิด Terminal ในโฟลเดอร์โปรเจกต์**
   ```bash
   cd Charoensup_Wealth_Manager_website
   ```

2. **ติดตั้ง Dependencies**
   ```bash
   npm install
   ```

3. **รัน Development Server**
   ```bash
   npm run dev
   ```

4. **เปิดดูหน้าเว็บ**
   เปิดเบราว์เซอร์แล้วไปที่ URL ที่แสดงใน Terminal (เช่น `http://localhost:5173/`)

### 3. คำสั่งอื่นๆ ที่มีให้ใช้งาน
- `npm run build` : ทำการคอมไพล์และ Build โปรเจกต์สำหรับ Production ไว้ที่โฟลเดอร์ `dist/`
- `npm run preview` : จำลองเปิดดูผลลัพธ์ของโฟลเดอร์ `dist/` ก่อนนำขึ้นเซิร์ฟเวอร์จริง
- `npm run lint` : ตรวจสอบคุณภาพโค้ดด้วย Oxlint

---

## 🧪 คำแนะนำสำหรับการทดสอบ Mockup

1. เมื่อเปิดหน้าแรก ระบบจะพาไปยังหน้า **`/login`** อัตโนมัติหากยังไม่ได้เข้าสู่ระบบ
2. ในหน้า **`/login`** มีกล่อง **"เลือกเข้า Role ต่างๆ (Mockup)"**:
   - สามารถคลิกปุ่มบทบาทใดก็ได้ (Admin, แผนกขาย, แผนกคลัง, แผนกบัญชี) เพื่อเข้าสู่ระบบในฐานะนั้นทันทีโดยไม่ต้องพิมพ์
   - หรือกรอก **Username** และ **Password** ในฟอร์มด้านล่างตามปกติ
3. เมื่อเข้าสู่ระบบแล้ว:
   - แถบเมนูด้านล่างซ้ายและด้านบนขวาจะแสดงชื่อ, รหัสบทบาท และ Avatar ของผู้ใช้งานปัจจุบัน
   - สามารถกดปุ่ม **"ออกจากระบบ"** ที่มุมบนขวาหรือที่แถบ Sidebar เพื่อกลับไปหน้า Login และทดสอบบทบาทอื่นได้ตลอดเวลา
4. **สำหรับการนำไปพัฒนาเป็นระบบจริง**:
   - ในไฟล์ `src/pages/login/LoginPage.jsx` ได้ใส่คอมเมนต์ `/* MOCKUP ONLY */` ไว้แล้ว สามารถลบส่วนปุ่มเข้าสู่ระบบด่วนออกได้ทันทีเมื่อต่อระบบ Authentication ของจริง

---

© 2026 **Charoensup Wealth Manager** — Mockup Front-end Application
