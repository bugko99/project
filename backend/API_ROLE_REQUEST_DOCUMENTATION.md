# Backend API Documentation - Role Request System

## เพิ่ม Role และ Features ใหม่

### สิ่งที่เพิ่มเติม:
1. **Role ใหม่**: `Guest` - ผู้ใช้ทั่วไป
2. **User Model**: เพิ่ม `account_status` field
3. **RoleRequest Model**: ตารางใหม่สำหรับจัดการคำขอสิทธิ์
4. **API Endpoints**: `/api/role-requests` สำหรับจัดการคำขอ
5. **Register Endpoint**: `/api/auth/register` สำหรับสมัครสมาชิก

---

## Models

### User Model (อัพเดท)
```javascript
{
  user_id: INTEGER (PK),
  name: STRING,
  email: STRING (UNIQUE),
  password_hash: STRING,
  role: ENUM('Admin', 'Researcher', 'Expert', 'Guest'), // เพิ่ม Guest
  account_status: ENUM('active', 'pending', 'suspended'), // เพิ่มใหม่
  created_at: TIMESTAMP,
  updated_at: TIMESTAMP
}
```

### RoleRequest Model (ใหม่)
```javascript
{
  request_id: INTEGER (PK),
  user_id: INTEGER (FK -> users),
  requested_role: ENUM('Researcher', 'Expert'),
  reason: TEXT (50-2000 chars),
  expertise: STRING (สำหรับ Expert),
  organization: STRING,
  supporting_documents: TEXT (JSON array),
  status: ENUM('pending', 'approved', 'rejected'),
  admin_id: INTEGER (FK -> users),
  admin_comment: TEXT,
  requested_at: TIMESTAMP,
  processed_at: TIMESTAMP
}
```

---

## API Endpoints

### Authentication

#### POST `/api/auth/register` (ใหม่)
สมัครสมาชิกใหม่ (Guest)

**Request Body:**
```json
{
  "name": "ชื่อ-นามสกุล",
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "สมัครสมาชิกสำเร็จ",
  "data": {
    "token": "jwt_token",
    "user": {
      "user_id": 1,
      "name": "ชื่อ-นามสกุล",
      "email": "user@example.com",
      "role": "Guest",
      "account_status": "active"
    }
  }
}
```

#### POST `/api/auth/login` (อัพเดท)
เข้าสู่ระบบ - เพิ่มการตรวจสอบ `account_status`

**Response เพิ่มเติม:**
```json
{
  "data": {
    "user": {
      "account_status": "active" // เพิ่มใหม่
    }
  }
}
```

---

### Role Requests

#### POST `/api/role-requests`
Guest ส่งคำขอสิทธิ์

**Headers:**
```
Authorization: Bearer <token>
```

**Permissions:** Guest only

**Request Body:**
```json
{
  "requested_role": "Researcher", // or "Expert"
  "reason": "เหตุผล 50-2000 ตัวอักษร",
  "expertise": "ความเชี่ยวชาญ (สำหรับ Expert)",
  "organization": "หน่วยงาน/สถาบัน",
  "supporting_documents": ["path/to/file1.pdf", "path/to/file2.pdf"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "ส่งคำขอเรียบร้อยแล้ว รอการพิจารณาจากผู้ดูแลระบบ",
  "data": {
    "request_id": 1,
    "user_id": 1,
    "requested_role": "Researcher",
    "status": "pending",
    "requested_at": "2025-12-15T10:00:00Z"
  }
}
```

**Validation:**
- Guest มีคำขอ pending ได้เพียง 1 คำขอ
- reason ต้องมี 50-2000 ตัวอักษร
- Expert ต้องระบุ expertise และ organization

---

#### GET `/api/role-requests/my-requests`
Guest ดูคำขอของตัวเอง

**Headers:**
```
Authorization: Bearer <token>
```

**Permissions:** Guest only

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "request_id": 1,
      "requested_role": "Researcher",
      "reason": "...",
      "status": "pending",
      "requested_at": "2025-12-15T10:00:00Z",
      "admin": null
    }
  ]
}
```

---

#### GET `/api/role-requests`
Admin ดูคำขอทั้งหมด

**Headers:**
```
Authorization: Bearer <token>
```

**Permissions:** Admin only

**Query Parameters:**
- `status` (optional): pending | approved | rejected

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "request_id": 1,
      "requested_role": "Researcher",
      "reason": "...",
      "status": "pending",
      "requested_at": "2025-12-15T10:00:00Z",
      "user": {
        "user_id": 1,
        "name": "ชื่อผู้ใช้",
        "email": "user@example.com",
        "role": "Guest"
      },
      "admin": null
    }
  ]
}
```

---

#### GET `/api/role-requests/:id`
Admin ดูคำขอเฉพาะ

**Headers:**
```
Authorization: Bearer <token>
```

**Permissions:** Admin only

**Response:**
```json
{
  "success": true,
  "data": {
    "request_id": 1,
    "requested_role": "Researcher",
    "reason": "...",
    "expertise": "AI, Machine Learning",
    "organization": "มหาวิทยาลัยXYZ",
    "status": "pending",
    "requested_at": "2025-12-15T10:00:00Z",
    "user": {
      "user_id": 1,
      "name": "ชื่อผู้ใช้",
      "email": "user@example.com"
    }
  }
}
```

---

#### PUT `/api/role-requests/:id/approve`
Admin อนุมัติคำขอ

**Headers:**
```
Authorization: Bearer <token>
```

**Permissions:** Admin only

**Request Body:**
```json
{
  "admin_comment": "ความเห็นจากแอดมิน (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "อนุมัติคำขอเรียบร้อยแล้ว",
  "data": {
    "request_id": 1,
    "status": "approved",
    "admin_id": 1,
    "processed_at": "2025-12-15T11:00:00Z"
  }
}
```

**การทำงาน:**
1. อัพเดทสถานะคำขอเป็น `approved`
2. เปลี่ยน role ของ user เป็น `requested_role`
3. ตั้ง `account_status` เป็น `active`

---

#### PUT `/api/role-requests/:id/reject`
Admin ปฏิเสธคำขอ

**Headers:**
```
Authorization: Bearer <token>
```

**Permissions:** Admin only

**Request Body:**
```json
{
  "admin_comment": "เหตุผลในการปฏิเสธ (ต้องมีอย่างน้อย 20 ตัวอักษร)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "ปฏิเสธคำขอเรียบร้อยแล้ว",
  "data": {
    "request_id": 1,
    "status": "rejected",
    "admin_id": 1,
    "admin_comment": "เหตุผล...",
    "processed_at": "2025-12-15T11:00:00Z"
  }
}
```

**Validation:**
- admin_comment ต้องมีอย่างน้อย 20 ตัวอักษร

---

#### GET `/api/role-requests/statistics/summary`
Admin ดูสถิติคำขอสิทธิ์

**Headers:**
```
Authorization: Bearer <token>
```

**Permissions:** Admin only

**Response:**
```json
{
  "success": true,
  "data": {
    "pending": 5,
    "approved": 10,
    "rejected": 2,
    "pending_researcher": 3,
    "pending_expert": 2
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "กรุณากรอกข้อมูลให้ครบถ้วน"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "ไม่พบ Token กรุณาเข้าสู่ระบบ"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "ไม่พบคำขอ"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "เกิดข้อผิดพลาดในการดำเนินการ"
}
```

---

## Workflow

### การสมัครสมาชิกและขอสิทธิ์

1. **สมัครสมาชิก**: POST `/api/auth/register`
   - ได้รับ role เป็น `Guest`
   - ได้รับ token สำหรับเข้าสู่ระบบ

2. **ส่งคำขอสิทธิ์**: POST `/api/role-requests`
   - Guest กรอกแบบฟอร์มขอเป็น Researcher หรือ Expert
   - สถานะเป็น `pending`

3. **Admin พิจารณา**:
   - GET `/api/role-requests` - ดูคำขอทั้งหมด
   - PUT `/api/role-requests/:id/approve` - อนุมัติ
   - PUT `/api/role-requests/:id/reject` - ปฏิเสธ

4. **Guest ตรวจสอบผล**:
   - GET `/api/role-requests/my-requests` - ดูสถานะคำขอ
   - หากอนุมัติ: role จะเปลี่ยนเป็น Researcher/Expert
   - หากปฏิเสธ: สามารถส่งคำขอใหม่ได้

---

## Database Relations

```
users (1) ---> (N) role_requests (user_id)
users (1) ---> (N) role_requests (admin_id)
```

---

## Environment Variables

ไม่มีการเพิ่ม environment variables ใหม่

---

## Testing

### Test Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Test Create Role Request
```bash
curl -X POST http://localhost:5000/api/role-requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "requested_role": "Researcher",
    "reason": "ต้องการเป็นนักวิจัยเพื่อทำโครงการวิจัยด้าน AI และ Machine Learning ซึ่งเป็นสาขาที่สนใจ"
  }'
```

### Test Approve Request (Admin)
```bash
curl -X PUT http://localhost:5000/api/role-requests/1/approve \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "admin_comment": "อนุมัติเรียบร้อย"
  }'
```
