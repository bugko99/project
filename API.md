# API Documentation & Database Structure

เอกสารนี้รวบรวมข้อมูลเกี่ยวกับโครงสร้างฐานข้อมูลและรายการ API ที่ถูกเรียกใช้งานในแต่ละหน้าของระบบ Assist Researcher

## 1. โครงสร้างฐานข้อมูล (Database Schema)

ระบบใช้ฐานข้อมูล Relational Database (MySQL, SQLite) โดยมีตารางหลักดังนี้:

### Users (`users`)
เก็บข้อมูลผู้ใช้งานระบบ
- `user_id` (PK): รหัสผู้ระบุผู้ใช้
- `name`: ชื่อ-นามสกุล
- `email`: อีเมล (ใช้ในการเข้าสู่ระบบ, Unique)
- `password_hash`: รหัสผ่านที่เข้ารหัสแล้ว
- `role`: บทบาท (Admin, Researcher, Expert, Guest)
- `account_status`: สถานะบัญชี (active, pending, suspended)
- `affiliation`: สังกัด/หน่วยงาน
- `bio`: ประวัติย่อ
- `phone_number`: เบอร์โทรศัพท์
- `created_at`, `updated_at`: เวลาที่สร้างและแก้ไขล่าสุด

### Projects (`projects`)
เก็บข้อมูลโครงการวิจัย
- `project_id` (PK): รหัสโครงการ
- `project_name`: ชื่อโครงการ
- `description`: รายละเอียดโครงการ
- `funding_source`: แหล่งทุน
- `funding_type`: ประเภททุน (SF = Self Funding, FF = Full Funding)
- `budget`: งบประมาณ
- `rejection_reason`: เหตุผลที่ปฏิเสธ (ถ้ามี)
- `rejection_file`: ไฟล์แนบการปฏิเสธ (ถ้ามี)
- `status`: สถานะ (pending, approved, rejected, in_progress, completed)
- `receive_date`: วันที่รับเล่ม
- `deadline_date`: กำหนดการส่งงาน
- `researcher_id` (FK -> users): ผู้เสนอโครงการ
- `expert_id` (FK -> users): ผู้เชี่ยวชาที่ดูแล (ถ้ามี)
- `created_at`, `updated_at`: เวลาที่สร้างและแก้ไขล่าสุด

### Reports (`reports`)
เก็บข้อมูลรายงานความคืบหน้าโครงการ
- `report_id` (PK): รหัสรายงาน
- `project_id` (FK -> projects): โครงการที่รายงาน
- `researcher_id` (FK -> users): ผู้ส่งรายงาน
- `period`: งวดรายงาน (3, 6, 12 เดือน หรือ final)
- `file_path`: ที่อยู่ไฟล์รายงาน
- `status`: สถานะรายงาน (draft, submitted, reviewing, approved, rejected)
- `submitted_date`: วันที่ส่ง
- `description`: รายละเอียดเพิ่มเติม
- `budget_request`: งบประมาณที่เบิกจ่ายในงวดนี้
- `admin_comment`: ความเห็นจาก Admin
- `created_at`, `updated_at`: เวลาที่สร้างและแก้ไขล่าสุด

### Role Requests (`role_requests`)
เก็บข้อมูลคำขอเปลี่ยนบทบาท (เช่น Guest ขอเป็น Researcher หรือ Expert)
- `request_id` (PK): รหัสคำขอ
- `user_id` (FK -> users): ผู้ยื่นคำขอ
- `requested_role`: บทบาทที่ต้องการ (Researcher, Expert)
- `reason`: เหตุผลที่ขอ
- `expertise`: ความเชี่ยวชาญ (สำหรับ Expert)
- `organization`: หน่วยงาน
- `supporting_documents`: เอกสารประกอบ
- `status`: สถานะคำขอ (pending, approved, rejected)
- `admin_id` (FK -> users): ผู้ดำเนินการอนุมัติ/ปฏิเสธ
- `admin_comment`: ความเห็นจาก Admin
- `processed_at`: เวลาที่อนุมัติ/ปฏิเสธ
- `requested_at`: วันที่ยื่นคำขอ

### Messages (`messages`)
เก็บข้อความแชทระหว่างผู้ใช้
- `message_id` (PK): รหัสข้อความ
- `sender_id` (FK -> users): ผู้ส่ง
- `receiver_id` (FK -> users): ผู้รับ
- `content`: เนื้อหาข้อความ
- `is_read`: สถานะการอ่าน
- `created_at`, `updated_at`: เวลาที่สร้างแก้ไข

### Notifications (`notifications`)
เก็บการแจ้งเตือนต่างๆ ของระบบ
- `id` (PK): รหัสการแจ้งเตือน
- `user_id` (FK -> users): ผู้รับแจ้งเตือน
- `type`: ประเภทการแจ้งเตือน
- `message`: ข้อความแจ้งเตือน
- `is_read`: สถานะการอ่าน
- `related_id`: ID ของข้อมูลที่เกี่ยวข้อง (เช่น project_id, report_id)
- `related_type`: ประเภทข้อมูลที่เกี่ยวข้อง
- `created_at`, `updated_at`: เวลาที่สร้างแก้ไข

---

## 2. การใช้งาน API ในแต่ละหน้า (Frontend Pages)

### 1. หน้าเข้าสู่ระบบและลงทะเบียน (Authentication) - `Login.jsx`, `Register.jsx`
*   **Login**
    *   `POST /api/auth/login`: ตรวจสอบอีเมลและรหัสผ่านเพื่อเข้าสู่ระบบ
*   **Register**
    *   `POST /api/auth/register`: สมัครสมาชิกใหม่

### 2. หน้าหลักสำหรับ Guest (Guest Home) - `GuestHome.jsx`
*   `GET /api/dashboard/stats`: ดึงสถิติภาพรวม
*   `GET /api/dashboard/guest-stats`: ดึงสถิติสำหรับหน้า Guest
*   `GET /api/dashboard/guest-projects`: ดึงรายการโครงการสาธารณะ
*   `GET /api/dashboard/filter-options`: ดึงตัวเลือกสำหรับตัวกรอง (ปี, แหล่งทุน)

### 3. หน้าหลักสำหรับผู้ดูแลระบบ (Admin Home) - `AdminHome.jsx`
*   `GET /api/dashboard/filter-options`: ดึงตัวเลือกสำหรับตัวกรอง
*   `GET /api/dashboard/stats`: ดึงสถิติบอร์ดบริหาร
*   `GET /api/dashboard/report-submissions`: กราฟการส่งรายงานรายปี
*   `GET /api/dashboard/project-status`: กราฟสถานะโครงการ
*   `GET /api/dashboard/user-summary`: สรุปจำนวนผู้ใช้งานแยกตามบทบาท
*   `GET /api/dashboard/projects`: ตารางสรุปโครงการทั้งหมด
*   `PUT /api/projects/receive-projects`: บันทึกการรับเล่ม (Receive)
*   `PUT /api/projects/review-projects`: บันทึกผลการตรวจเล่ม (Review)

### 4. หน้าจัดการคำขอ (Requests) - `Requests.jsx`
*   `GET /api/role-requests`: ดึงรายการคำขอเปลี่ยนบทบาทและกรองตามสถานะ
*   `PUT /api/role-requests/:id/approve`: อนุมัติคำขอ
*   `PUT /api/role-requests/:id/reject`: ปฏิเสธคำขอ

### 5. หน้าหลักสำหรับนักวิจัย (Researcher Home) - `ResearcherHome.jsx`
*   `GET /api/researcher/filter-options`: ดึงตัวเลือกกรองสำหรับนักวิจัย
*   `GET /api/researcher/stats`: ดึงสถิติส่วนตัวของนักวิจัย
*   `GET /api/researcher/project-status`: สถานะโครงการของตนเอง
*   `GET /api/researcher/with-timeline`: รายการโครงการพร้อม Timeline การส่งรายงาน
*   `POST /api/projects`: สร้างโครงการใหม่
*   `PUT /api/projects/:id`: แก้ไขโครงการ
*   `DELETE /api/projects/:id`: ลบโครงการ

### 6. หน้าหลักสำหรับผู้เชี่ยวชาญ (Expert Home) - `ExpertHome.jsx`
*   `GET /api/expert/stats`: ดึงสถิติการตรวจสอบของผู้เชี่ยวชาญ
*   `GET /api/expert/score-chart`: กราฟคะแนนการประเมิน
*   `GET /api/expert/projects`: รายการโครงการที่ต้องตรวจสอบ

### 7. หน้าจัดการโครงการ (Projects Management) - `Projects.jsx`, `ProjectAdmin.jsx`, `ProjectResearcher.jsx`
*   `GET /api/projects`: ดึงข้อมูลโครงการทั้งหมด
*   `GET /api/projects/:id`: ดึงรายละเอียดโครงการเจาะจง
*   `PUT /api/projects/:id/approve`: อนุมัติโครงการ (Admin)
*   `PUT /api/projects/:id/reject`: ปฏิเสธโครงการ (Admin)

### 8. หน้าจัดการรายงาน (Reports Management) - `Reports.jsx`, `ReportAdmin.jsx`, `ReportResearcher.jsx`
*   `GET /api/reports`: ดึงรายการรายงานทั้งหมด
*   `GET /api/reports/:id`: ดึงรายละเอียดรายงาน
*   `POST /api/reports`: ส่งรายงานความคืบหน้า (Researcher)
*   `PUT /api/reports/:id/admin-review`: ตรวจสอบรายงาน (Admin)
*   `GET /api/reports/stats`: สถิติรายงาน
*   `GET /api/reports/activity`: กิจกรรมการส่งรายงานล่าสุด

### 9. หน้าตรวจสอบของผู้เชี่ยวชาญ (Expert Review) - `ReportExpert.jsx`
*   `GET /api/expert/review-history`: ประวัติการตรวจสอบ
*   `POST /api/expert/review-report`: ส่งผลการพิจารณารายงาน

### 10. หน้าโปรไฟล์ (Profile) - `Profile.jsx`
*   `GET /api/users/profile`: ดึงข้อมูลส่วนตัว
*   `PUT /api/users/profile`: แก้ไขข้อมูลส่วนตัว

### 11. หน้าแชท (Chat) - `Chat.jsx`, `ChatAdmin.jsx`
*   `GET /api/messages/users`: ดึงรายชื่อผู้ที่คุยด้วย
*   `GET /api/messages/:otherUserId`: ดึงข้อความสนทนากับผู้ใช้นั้นๆ
*   `POST /api/messages`: ส่งข้อความใหม่
*   `GET /api/messages/admin-contact`: ดึงข้อมูล Admin เพื่อเริ่มสนทนา

### 12. หน้าแจ้งเตือน (Notifications) - `Notifications.jsx`
*   `GET /api/notifications`: ดึงรายการแจ้งเตือนทั้งหมด
*   `PUT /api/notifications/:id/read`: อ่านการแจ้งเตือน
*   `PUT /api/notifications/read-all`: อ่านทั้งหมด
