# Frontend Components - Guest Home Dashboard

## ภาพรวม
หน้า Guest Home Dashboard สำหรับผู้ใช้ทั่วไป (Guest) หรือผู้ที่ยังไม่ได้ login เข้าระบบ แสดงภาพรวมข้อมูลโครงการวิจัยทั้งหมดในระบบ

---

## Components ที่สร้างใหม่

### 1. **StatCard.jsx**
Card component สำหรับแสดงสถิติสำคัญ (KPI)

**Props:**
- `title` (string) - หัวข้อ
- `value` (string/number) - ค่าที่แสดง
- `icon` (Component) - Lucide icon
- `bgColor` (string) - สี background ของ icon (Tailwind class)
- `iconColor` (string) - สีของ icon (Tailwind class)
- `trend` (string) - 'up' หรือ 'down' (optional)
- `trendValue` (string) - ข้อความแสดง trend (optional)

**ตัวอย่างการใช้งาน:**
```jsx
<StatCard 
  title="จำนวนโครงการทั้งหมด"
  value="487"
  icon={FolderOpen}
  bgColor="bg-blue-50"
  iconColor="text-blue-600"
  trend="up"
  trendValue="+12% จากปีที่แล้ว"
/>
```

---

### 2. **CategoryCard.jsx**
Card component สำหรับแสดงสถิติแยกตามหมวดหมู่

**Props:**
- `icon` (Component) - Lucide icon
- `title` (string) - ชื่อหมวดหมู่
- `count` (number) - จำนวน
- `bgColor` (string) - สี background
- `iconColor` (string) - สี icon

**ตัวอย่างการใช้งาน:**
```jsx
<CategoryCard 
  icon={TrendingUp}
  title="ยกระดับเศรษฐกิจฐานราก"
  count={78}
  bgColor="bg-blue-50"
  iconColor="text-blue-600"
/>
```

**Features:**
- Hover effect: scale และ shadow
- Responsive design

---

### 3. **FilterBar.jsx**
Component สำหรับตัวกรองข้อมูล

**Props:**
- `filters` (object) - object ของ filter values
  ```javascript
  {
    year: 'all',
    fundingSource: 'all',
    fundingType: 'all'
  }
  ```
- `onFilterChange` (function) - callback เมื่อเปลี่ยน filter
  ```javascript
  (key, value) => { ... }
  ```

**ตัวอย่างการใช้งาน:**
```jsx
const [filters, setFilters] = useState({
  year: 'all',
  fundingSource: 'all',
  fundingType: 'all'
});

const handleFilterChange = (key, value) => {
  setFilters(prev => ({ ...prev, [key]: value }));
};

<FilterBar filters={filters} onFilterChange={handleFilterChange} />
```

**Filter Options:**
- **ปีงบประมาณ:** ทั้งหมด, 2568, 2567, 2566, 2565, 2564
- **แหล่งทุน:** ทั้งหมด, สกสว, มท., วช., อื่นๆ
- **ประเภททุน:** ทั้งหมด, FF, SF

---

### 4. **ProjectTable.jsx**
Table component สำหรับแสดงรายละเอียดโครงการ

**Props:**
- `projects` (array) - array ของ project objects
  ```javascript
  {
    id: 1,
    title: 'ชื่อโครงการ',
    researcher: 'ชื่อนักวิจัย',
    department: 'สังกัด',
    fundingSource: 'แหล่งทุน',
    year: 'ปีงบประมาณ'
  }
  ```
- `currentPage` (number) - หน้าปัจจุบัน
- `totalPages` (number) - จำนวนหน้าทั้งหมด
- `onPageChange` (function) - callback เมื่อเปลี่ยนหน้า

**Features:**
- Search box
- Pagination (แสดง 10 รายการต่อหน้า)
- Hover effect บน row
- Responsive table
- แสดงจำนวนรายการ (เช่น 1-10 จาก 487)

**ตัวอย่างการใช้งาน:**
```jsx
const [currentPage, setCurrentPage] = useState(1);
const totalPages = Math.ceil(projects.length / 10);

<ProjectTable 
  projects={mockProjects}
  currentPage={currentPage}
  totalPages={totalPages}
  onPageChange={setCurrentPage}
/>
```

---

### 5. **ui/select.jsx**
Shadcn/ui Select component wrapper

**Components:**
- `Select` - Root component
- `SelectTrigger` - Trigger button
- `SelectValue` - Display value
- `SelectContent` - Dropdown content
- `SelectItem` - Item ใน dropdown
- `SelectGroup` - Group items
- `SelectLabel` - Label สำหรับ group
- `SelectSeparator` - Separator line

**ตัวอย่างการใช้งาน:**
```jsx
<Select value={value} onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue placeholder="เลือก..." />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>
```

---

## Pages

### **GuestHome.jsx**
หน้าหลักสำหรับ Guest/ผู้ไม่ได้ login

**Features:**

#### 1. Summary Cards (3 cards)
- จำนวนโครงการทั้งหมด
- Fundamental Fund (FF)
- Strategic Fund (SF)

#### 2. Filter Bar
- กรองตาม: ปีงบประมาณ, แหล่งทุน, ประเภททุน
- Auto reset pagination เมื่อเปลี่ยน filter

#### 3. Category Statistics (9 หมวดหมู่)
- ยกระดับเศรษฐกิจฐานราก
- พัฒนาผลิตภัณฑ์ชุมชน
- การท่องเที่ยวชุมชน
- สังคมสูงวัย
- การศึกษา
- บริหารจัดการน้ำ
- ศิลปะและวัฒนธรรม
- สาธารณสุข
- สิ่งแวดล้อม

#### 4. Charts (3 กราฟ)
**4.1 Bar Chart - งบประมาณแยกตามรายปี**
- แสดงข้อมูล 5 ปี (2564-2568)
- แกน Y แสดงเป็นล้านบาท
- Tooltip แสดงรายละเอียด

**4.2 Pie Chart - งบประมาณแยกตามแหล่งทุน**
- สกสว, มท., วช.
- แสดง % ใน label
- สีแยกตามแหล่งทุน

**4.3 Bar Chart - โครงการแยกตามคณะ**
- แสดง 7 คณะ/หน่วยงาน
- Layout แนวนอน
- เรียงตามจำนวน

#### 5. Project Table
- แสดง 487 โครงการ (mock data)
- Pagination: 10 รายการต่อหน้า
- Search functionality
- คอลัมน์: ลำดับ, ชื่อเรื่อง, นักวิจัย, สังกัด, แหล่งทุน, ปีงบประมาณ

---

## การติดตั้ง Dependencies

ตรวจสอบว่ามี packages เหล่านี้ใน `package.json`:

```json
{
  "dependencies": {
    "lucide-react": "^0.303.0",
    "recharts": "^2.10.3",
    "@radix-ui/react-select": "^2.0.0"
  }
}
```

หากยังไม่มี ให้รันคำสั่ง:
```bash
npm install lucide-react recharts @radix-ui/react-select
```

---

## Mock Data

ปัจจุบันใช้ mock data สำหรับการแสดงผล ซึ่งอยู่ใน `GuestHome.jsx`:

- `summaryStats` - สถิติ summary
- `categories` - หมวดหมู่วิจัย
- `budgetByYear` - งบประมาณรายปี
- `budgetBySource` - งบประมาณตามแหล่งทุน
- `projectsByDept` - โครงการตามคณะ
- `mockProjects` - รายการโครงการ 487 รายการ

**การเชื่อมต่อกับ Backend:**
แทนที่ mock data ด้วย API calls:
```javascript
// Example
useEffect(() => {
  const fetchProjects = async () => {
    const response = await fetch('/api/projects');
    const data = await response.json();
    setProjects(data);
  };
  fetchProjects();
}, [filters]);
```

---

## การใช้งาน

1. **Import GuestHome page:**
```javascript
import GuestHome from './pages/GuestHome';
```

2. **ใช้ใน routing:**
```javascript
<Route path="/" element={<GuestHome />} />
```

3. **หรือใช้ใน Home.jsx:**
```javascript
export default function Home() {
  const user = useAuth(); // ตรวจสอบ user
  
  if (!user || user.role === 'Guest') {
    return <GuestHome />;
  }
  
  return <DashboardForLoggedInUser />;
}
```

---

## Responsive Design

ทุก component รองรับ responsive:
- **Mobile (< 768px):** 1 column
- **Tablet (768px - 1024px):** 2 columns
- **Desktop (> 1024px):** 3-4 columns

---

## Color Scheme

ใช้ Tailwind colors:
- **Primary:** Blue (bg-blue-50, text-blue-600)
- **Success:** Green (bg-green-50, text-green-600)
- **Warning:** Yellow (bg-yellow-50, text-yellow-600)
- **Info:** Cyan (bg-cyan-50, text-cyan-600)
- **Danger:** Red (bg-red-50, text-red-600)
- **Secondary:** Purple, Indigo, Pink, Emerald

---

## Future Enhancements

1. **Real-time filtering:**
   - กรองข้อมูลจริงตาม filters
   - อัพเดท charts และ table

2. **Export functionality:**
   - Export table เป็น Excel/PDF
   - Export charts เป็นรูปภาพ

3. **Advanced search:**
   - Search แบบ full-text
   - Filter แบบ multi-select

4. **Animations:**
   - Smooth transitions
   - Loading skeletons
   - Chart animations

5. **Accessibility:**
   - ARIA labels
   - Keyboard navigation
   - Screen reader support

---

## Troubleshooting

### ปัญหา: Chart ไม่แสดง
**แก้ไข:** ตรวจสอบว่าติดตั้ง recharts แล้ว
```bash
npm install recharts
```

### ปัญหา: Select dropdown ไม่ทำงาน
**แก้ไข:** ตรวจสอบว่าติดตั้ง @radix-ui/react-select แล้ว
```bash
npm install @radix-ui/react-select
```

### ปัญหา: Icons ไม่แสดง
**แก้ไข:** ตรวจสอบว่าติดตั้ง lucide-react แล้ว
```bash
npm install lucide-react
```

---

## Performance Tips

1. **Lazy load charts:**
```javascript
import { lazy, Suspense } from 'react';
const Charts = lazy(() => import('./Charts'));

<Suspense fallback={<div>Loading...</div>}>
  <Charts />
</Suspense>
```

2. **Memoize expensive calculations:**
```javascript
const filteredProjects = useMemo(() => {
  return projects.filter(/* filter logic */);
}, [projects, filters]);
```

3. **Virtualize long lists:**
```javascript
import { useVirtualizer } from '@tanstack/react-virtual';
```

---

## License
MIT
