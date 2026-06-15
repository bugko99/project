# Assist Researcher System

ระบบติดตามงานของนักวิจัย (Research Tracking System)

## ภาพรวมโปรเจกต์

ระบบจัดการและติดตามโครงการวิจัย เพื่อให้เจ้าหน้าที่สำนักงานวิจัยสามารถติดตามการส่งรายงานของนักวิจัยได้ ผู้ทรงคุณวุฒิตรวจรายงานได้ง่ายขึ้น นักวิจัยรู้ข้อผิดพลาดของตัวเองง่ายขึ้น และลดภาระการตามงานของเจ้าหน้าที่

**ผู้ใช้งานหลัก 4 บทบาท:**
- **Admin (เจ้าหน้าที่สำนักงานวิจัย)** — จัดการผู้ใช้ อนุมัติโครงการ ส่งโครงการ/รายงานให้ผู้ทรง ติดตามสถานะทั้งหมด
- **Expert (ผู้ทรงคุณวุฒิ)** — ประเมินโครงการและรายงาน ให้คำแนะนำข้อเสนอแนะ
- **Researcher (นักวิจัย)** — สร้างโครงการ ส่งรายงานตามรอบ ดูผลประเมิน
- **Guest (ผู้ใช้ทั่วไป)** — ดูข้อมูลทั่วไป ขอสิทธิ์เปลี่ยนบทบาทเป็น Researcher หรือ Expert

---

## Technology Stack

| Component | Technology |
|---|---|
| **Frontend Framework** | React 18 + Vite |
| **UI & Styling** | Tailwind CSS, Material-UI (@mui/material), shadcn/ui |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **Notifications (Toast)** | Sonner |
| **HTTP Client** | Axios |
| **Date Utility** | date-fns |
| **Backend Framework** | Express.js (Node.js) |
| **ORM** | Sequelize |
| **Database** | MySQL |
| **Authentication** | JWT + bcryptjs |
| **File Upload** | Multer |
| **Security** | Helmet, CORS, Express Rate Limit |
| **Validation** | Express Validator |

---

## โครงสร้างโปรเจกต์

```
Assist_Researcher_System/
├── frontend/                   # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ui/             # Base UI components (shadcn)
│   │   │   └── ui_adminhome/   # Admin dashboard components
│   │   ├── context/            # React Context (AuthContext)
│   │   ├── lib/                # API client & utilities
│   │   ├── pages/              # Page components (22 pages)
│   │   └── routes/             # Route definitions
│   ├── package.json
│   └── vite.config.js
├── backend/                    # Node.js + Express backend
│   ├── api/                    # API route handlers (10 routes)
│   ├── middleware/              # Auth & role middleware
│   ├── src/
│   │   ├── config/             # Database configuration
│   │   ├── model/              # Sequelize models (10 models)
│   │   └── seeder/             # Database seeders
│   ├── uploads/                # Uploaded files storage
│   │   ├── chat/               # Chat attachments
│   │   ├── projects/           # Project files
│   │   ├── reports/            # Report files
│   │   └── reviews/            # Expert review files
│   ├── utils/                  # Helper functions & notifications
│   ├── server.js
│   └── package.json
├── API.md                      # API & Database documentation
├── PROJECT_REFERENCE.md        # Project reference & design guidelines
└── README.md
```

---

## ฟีเจอร์หลัก

### ระบบ Authentication & Authorization
- ✅ ลงทะเบียน / เข้าสู่ระบบ (JWT-based)
- ✅ Role-based Access Control (Admin, Researcher, Expert, Guest)
- ✅ ระบบขอสิทธิ์เปลี่ยนบทบาท (Guest → Researcher / Expert)
- ✅ จัดการสถานะบัญชี (active, pending, suspended)

### จัดการโครงการวิจัย
- ✅ CRUD โครงการ (สร้าง ดู แก้ไข ลบ)
- ✅ สถานะโครงการ: pending → approved → in_progress → completed (หรือ rejected)
- ✅ จัดการงบประมาณและแหล่งทุน (SF / FF)
- ✅ อัพโหลดไฟล์เอกสารโครงการ
- ✅ มอบหมายผู้ทรงคุณวุฒิประเมินโครงการ
- ✅ ติดตาม deadline และกำหนดการต่างๆ

### ระบบส่งรายงานและประเมิน
- ✅ ส่งรายงานตามรอบ (6 เดือน, 12 เดือน)
- ✅ Workflow รายงาน: draft → submitted → scheduled → reviewing → expert_approved → approved
- ✅ ผู้ทรงประเมินพร้อมข้อเสนอแนะ (continue, revise, terminate)
- ✅ Admin ตรวจสอบและอนุมัติขั้นสุดท้าย
- ✅ กำหนดวันนำเสนอผลงาน
- ✅ ติดตามงบประมาณเบิกจ่ายรายงวด

### Dashboard & Analytics
- ✅ Admin Dashboard — สถิติภาพรวมทั้งระบบ กรองตามปี/นักวิจัย/ผู้ทรง
- ✅ Researcher Dashboard — สถิติโครงการ รายงาน สถานะ ประเภททุน
- ✅ Expert Dashboard — โครงการ/รายงานที่รอตรวจ ประวัติการประเมิน
- ✅ Guest Dashboard — สถิติภาพรวมสาธารณะ
- ✅ กราฟแสดงสถานะโครงการและรายงาน (Recharts)

### ระบบแชท
- ✅ แชทตัวต่อตัวระหว่างผู้ใช้
- ✅ แชทกลุ่ม
- ✅ แชทที่เชื่อมโยงกับโครงการ
- ✅ แนบไฟล์ในแชท (สูงสุด 10MB)
- ✅ สถานะการอ่านข้อความ

### ระบบแจ้งเตือน
- ✅ แจ้งเตือนตามเหตุการณ์ (โครงการ, รายงาน, คำขอสิทธิ์)
- ✅ ตั้งค่าแจ้งเตือนอัตโนมัติ (กำหนดช่วงเวลาได้)
- ✅ Admin จัดการการตั้งค่าแจ้งเตือนส่วนกลาง
- ✅ ทำเครื่องหมายอ่านแล้ว / ดูประวัติแจ้งเตือน

### อัพโหลดไฟล์
- ✅ อัพโหลดไฟล์โครงการ, รายงาน, เอกสารประเมิน
- ✅ อัพโหลดเอกสารประกอบคำขอสิทธิ์
- ✅ แนบไฟล์ในแชท

---

## หน้าเว็บทั้งหมด (Frontend Pages)

| หน้า | Route | คำอธิบาย |
|---|---|---|
| Home | `/` | หน้าแรก |
| Login | `/login` | เข้าสู่ระบบ |
| Register | `/register` | สมัครสมาชิก |
| Profile | `/profile` | จัดการโปรไฟล์ |
| Notifications | `/notifications` | ศูนย์แจ้งเตือน |
| Requests | `/requests` | ขอสิทธิ์เปลี่ยนบทบาท |
| **Admin** | | |
| Admin Dashboard | `/dashboard` | แดชบอร์ดผู้ดูแล |
| Project Management | `/admin/projects` | จัดการโครงการ |
| Report Management | `/admin/reports` | จัดการรายงาน |
| Progress Tracking | `/admin/progress/:id` | ติดตามความคืบหน้า |
| Admin Chat | `/admin/chat` | แชทสำหรับผู้ดูแล |
| **Researcher** | | |
| Researcher Dashboard | `/researcher` | แดชบอร์ดนักวิจัย |
| My Projects | `/researcher/projects` | โครงการของฉัน |
| Submit Report | `/researcher/projects/:id/report` | ส่งรายงาน |
| **Expert** | | |
| Expert Dashboard | `/expert` | แดชบอร์ดผู้ทรง |
| Expert Reports | `/expert/reports` | รายงานที่ต้องตรวจ |
| Review Report | `/expert/report/:id` | ประเมินรายงาน |
| **อื่นๆ** | | |
| Chat | `/chat`, `/chat/:projectId` | แชท |
| Projects | `/projects` | รายการโครงการ |
| Reports | `/reports` | รายการรายงาน |

---

## API Routes

| Prefix | ไฟล์ | คำอธิบาย |
|---|---|---|
| `/api/auth` | auth.js | Login, Register |
| `/api/users` | users.js | จัดการผู้ใช้ |
| `/api/projects` | projects.js | CRUD โครงการ, อัพโหลดไฟล์ |
| `/api/reports` | reports.js | ส่ง/ตรวจรายงาน |
| `/api/role-requests` | roleRequests.js | คำขอเปลี่ยนบทบาท |
| `/api/dashboard` | dashboard.js | สถิติ Admin Dashboard |
| `/api/researcher` | researcher.js | สถิติ Researcher |
| `/api/expert` | expert.js | สถิติ Expert |
| `/api/messages` | messages.js | แชทและข้อความ |
| `/api/notifications` | notifications.js | ระบบแจ้งเตือน |

---

## Database Models

| Model | คำอธิบาย |
|---|---|
| **User** | ผู้ใช้งาน (Admin, Researcher, Expert, Guest) |
| **Project** | โครงการวิจัย |
| **Report** | รายงานความคืบหน้า (6, 12 เดือน) |
| **ProjectReview** | การประเมินโครงการโดยผู้ทรง |
| **ReportReview** | การประเมินรายงานโดยผู้ทรง |
| **Message** | ข้อความแชท (ตัวต่อตัว / กลุ่ม) |
| **Notification** | การแจ้งเตือน |
| **NotificationSetting** | ตั้งค่าแจ้งเตือนอัตโนมัติ |
| **RoleRequest** | คำขอเปลี่ยนบทบาท |

---

## การติดตั้ง

### ข้อกำหนดเบื้องต้น
- Node.js (v18 หรือสูงกว่า)
- MySQL (v8 หรือสูงกว่า)
- npm

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env    # แก้ไขค่า DB, JWT, SMTP ในไฟล์ .env
npm run dev             # รันที่ http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env    # แก้ไขค่า API URL ในไฟล์ .env
npm run dev             # รันที่ http://localhost:5173
```

### สร้างฐานข้อมูล

```sql
CREATE DATABASE assist_researcher_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> ระบบจะ sync โครงสร้างตารางอัตโนมัติผ่าน Sequelize เมื่อเริ่มต้น server

---

## การตั้งค่า Environment Variables

### Backend (.env)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=assist_researcher_db

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads

# CORS
FRONTEND_URL=http://localhost:5173

# SMTP (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_password
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
VITE_ENV=development
```

---

## User Roles & Permissions

### Admin (ผู้ดูแลระบบ)
- เพิ่ม/ลบ/แก้ไขข้อมูลผู้ใช้
- ตรวจสอบและอนุมัติโครงการ
- ส่งโครงการ/รายงานให้ผู้ทรงตรวจ
- ส่งผลประเมินของผู้ทรงให้นักวิจัย
- จัดการการตั้งค่าแจ้งเตือนส่วนกลาง
- อนุมัติ/ปฏิเสธคำขอเปลี่ยนบทบาท

### Expert (ผู้ทรงคุณวุฒิ)
- ดูโครงการที่ได้รับมอบหมาย
- ประเมินโครงการและรายงาน (continue, revise, terminate)
- ส่งผลประเมินกลับ Admin
- ดูประวัติการประเมินของตนเอง

### Researcher (นักวิจัย)
- สร้างและจัดการโครงการของตนเอง
- ส่งรายงานตามรอบ (6, 12 เดือน)
- ยกเลิก/แก้ไขโครงการหรือรายงานที่ยังรออนุมัติ
- ดูผลประเมินและสถานะโครงการ/รายงาน

### Guest (ผู้ใช้ทั่วไป)
- ดูข้อมูลทั่วไปของระบบ
- ขอสิทธิ์เป็น Researcher หรือ Expert
- ติดตามสถานะคำขอสิทธิ์
- แก้ไขโปรไฟล์ส่วนตัว

---

## Scripts

### Backend
```bash
npm start         # รัน production server
npm run dev       # รัน development server (nodemon)
```

### Frontend
```bash
npm run dev       # รัน development server
npm run build     # build สำหรับ production
npm run preview   # preview production build
npm run lint      # ตรวจสอบ code quality
```

---

## Security

- JWT Authentication พร้อม token expiration
- Password hashing ด้วย bcryptjs
- HTTP Security Headers ด้วย Helmet
- Rate Limiting (100 req/15min production, 1000 req/15min development)
- CORS configuration
- Input validation ด้วย Express Validator
- Role-based access control middleware

---

## License

ISC

## Author

Assist Researcher System Team
