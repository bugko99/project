import React from 'react';
import { Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';

export default function FilterBar({ filters, onFilterChange }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-muted-foreground" />
          <CardTitle className="text-lg font-semibold">ตัวกรองข้อมูล</CardTitle>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* ปีงบประมาณ */}
          <div className="space-y-2">
            <Label>ปีงบประมาณ</Label>
            <Select 
              value={filters.year} 
              onValueChange={(value) => onFilterChange('year', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="เลือกปีงบประมาณ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="2569">2569</SelectItem>
                <SelectItem value="2568">2568</SelectItem>
                <SelectItem value="2567">2567</SelectItem>
                <SelectItem value="2566">2566</SelectItem>
                <SelectItem value="2565">2565</SelectItem>
                <SelectItem value="2564">2564</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* แหล่งทุน */}
          <div className="space-y-2">
            <Label>แหล่งทุน</Label>
            <Select 
              value={filters.fundingSource} 
              onValueChange={(value) => onFilterChange('fundingSource', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="เลือกแหล่งทุน" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="สกสว">สกสว</SelectItem>
                <SelectItem value="มท">มหาวิทยาลัยเทคโนโลยีสุรนารี</SelectItem>
                <SelectItem value="วช">สำนักงานคณะกรรมการวิจัยแห่งชาติ</SelectItem>
                <SelectItem value="other">อื่นๆ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* ประเภททุน */}
          <div className="space-y-2">
            <Label>ประเภททุน</Label>
            <Select 
              value={filters.fundingType} 
              onValueChange={(value) => onFilterChange('fundingType', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="เลือกประเภททุน" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="FF">Fundamental Fund (FF)</SelectItem>
                <SelectItem value="SF">Strategic Fund (SF)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
