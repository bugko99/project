import React from 'react';
import { Filter, X, Search } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Input } from './ui/input';

export default function DashboardFilterBar({ filters, onFilterChange, onReset, filterOptions }) {
  const years = ['2564', '2565', '2566', '2567', '2568', '2569'];

  const handleValueChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value === 'all' ? '' : value });
  };

  const handleInputChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-muted-foreground" />
          <CardTitle className="text-lg font-semibold">ตัวกรองข้อมูล</CardTitle>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Year Filter */}
          <div className="space-y-2">
            <Label>ปีงบประมาณ</Label>
            <Select
              value={filters.year ? String(filters.year) : 'all'}
              onValueChange={(value) => handleValueChange('year', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="ทุกปี" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทุกปี</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Period Filter */}
          <div className="space-y-2">
            <Label>รอบรายงาน</Label>
            <Select
              value={filters.timeRange || 'all'}
              onValueChange={(value) => handleValueChange('timeRange', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="ทั้งหมด" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="3">3 เดือน</SelectItem>
                <SelectItem value="6">6 เดือน</SelectItem>
                <SelectItem value="12">12 เดือน</SelectItem>
                <SelectItem value="final">ปิดเล่ม (ฉบับสมบูรณ์)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Researcher Filter */}
          <div className="space-y-2">
            <Label>ค้นหานักวิจัย</Label>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder="พิมพ์ชื่อนักวิจัย... (Enter เพื่อค้นหา)"
                className="pl-8"
                defaultValue={filters.researcherName || ''}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleInputChange('researcherName', e.currentTarget.value);
                  }
                }}
                onBlur={(e) => handleInputChange('researcherName', e.target.value)}
              />
            </div>
          </div>

          {/* Expert Filter */}
          <div className="space-y-2">
            <Label>ค้นหาผู้ทรงคุณวุฒิ</Label>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder="พิมพ์ชื่อผู้ทรงฯ... (Enter เพื่อค้นหา)"
                className="pl-8"
                defaultValue={filters.expertName || ''}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleInputChange('expertName', e.currentTarget.value);
                  }
                }}
                onBlur={(e) => handleInputChange('expertName', e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={onReset} size="sm">
            <X className="w-4 h-4 mr-2" />
            ล้างตัวกรอง
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
