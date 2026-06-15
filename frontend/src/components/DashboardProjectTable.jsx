import React from 'react';
import { Calendar, User, FlaskConical, FileText } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';

const STATUS_BADGE = {
  pending: { label: 'รออนุมัติ', variant: 'secondary' },
  approved: { label: 'อนุมัติแล้ว', variant: 'default' },
  rejected: { label: 'ไม่ผ่าน', variant: 'destructive' },
  in_progress: { label: 'กำลังดำเนินการ', variant: 'outline' },
  completed: { label: 'เสร็จสิ้น', variant: 'secondary' }
};

export default function DashboardProjectTable({ projects }) {
  if (!projects || projects.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>โครงการทั้งหมด</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <p>ไม่มีข้อมูลโครงการ</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>โครงการทั้งหมด</CardTitle>
        <CardDescription>รายละเอียดโครงการและสถานะปัจจุบัน</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ชื่อโครงการ</TableHead>
              <TableHead>ปีงบประมาณ</TableHead>
              <TableHead>ผู้เชี่ยวชาญ</TableHead>
              <TableHead>นักวิจัย</TableHead>
              <TableHead className="text-center">จำนวนรายงาน</TableHead>
              <TableHead>สถานะ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => {
              const fiscalYear = new Date(project.created_at).getFullYear() + 543;
              const statusInfo = STATUS_BADGE[project.status] || STATUS_BADGE.pending;

              return (
                <TableRow key={project.project_id}>
                  <TableCell>
                    <div className="font-medium text-foreground">{project.project_name}</div>
                    {project.description && (
                      <div className="text-sm text-muted-foreground line-clamp-1 mt-1">
                        {project.description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{fiscalYear}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {project.expert ? (
                      <div className="flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-blue-500" />
                        <div>
                          <div className="text-sm font-medium text-foreground">{project.expert.name}</div>
                          <div className="text-xs text-muted-foreground">{project.expert.email}</div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">ยังไม่มีผู้เชี่ยวชาญ</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {project.researcher ? (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-green-500" />
                        <div>
                          <div className="text-sm font-medium text-foreground">{project.researcher.name}</div>
                          <div className="text-xs text-muted-foreground">{project.researcher.email}</div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">ยังไม่มีนักวิจัย</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="inline-flex items-center gap-1 px-3 py-1 bg-secondary rounded-full">
                      <FileText className="w-4 h-4 text-secondary-foreground" />
                      <span className="text-sm font-medium text-secondary-foreground">{project.reportCount || 0}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusInfo.variant}>
                      {statusInfo.label}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
