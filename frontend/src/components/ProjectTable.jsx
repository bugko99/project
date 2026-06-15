import React from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

export default function ProjectTable({ projects, currentPage, totalPages, onPageChange }) {
  const startIndex = (currentPage - 1) * 10 + 1;
  const endIndex = Math.min(currentPage * 10, projects.length);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-4 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">รายละเอียดโครงการวิจัย</CardTitle>
          <div className="relative w-64">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="ค้นหาโครงการ..."
              className="pl-9"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[80px]">ลำดับ</TableHead>
              <TableHead>ชื่อเรื่อง</TableHead>
              <TableHead>นักวิจัย</TableHead>
              <TableHead>สังกัด</TableHead>
              <TableHead>แหล่งทุน</TableHead>
              <TableHead>ปีงบประมาณ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.slice((currentPage - 1) * 10, currentPage * 10).map((project, index) => (
              <TableRow key={project.id}>
                <TableCell className="font-medium">
                  {startIndex + index}
                </TableCell>
                <TableCell>
                  <div className="max-w-md">
                    <p className="font-medium">{project.title}</p>
                  </div>
                </TableCell>
                <TableCell>{project.researcher}</TableCell>
                <TableCell className="text-muted-foreground">{project.department}</TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {project.fundingSource}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{project.year}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <div className="px-6 py-4 border-t bg-muted/50 flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          แสดง {startIndex}–{endIndex} จาก {projects.length} รายการ
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "ghost"}
                size="sm"
                onClick={() => onPageChange(page)}
                className="w-8 h-8 p-0"
              >
                {page}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
