export const statusConfig = {
  pending: { label: 'รอตรวจสอบ', color: 'warning', progress: 10 },
  approved: { label: 'อนุมัติแล้ว', color: 'primary', progress: 30 },
  rejected: { label: 'ปฏิเสธ/แก้ไข', color: 'error', progress: 20 },
  in_progress: { label: 'กำลังดำเนินการ', color: 'secondary', progress: 65 },
  completed: { label: 'เสร็จสิ้น', color: 'success', progress: 100 },
};

export const getStatusMeta = (status) => statusConfig[status] || { label: status, color: 'default', progress: 0 };

export const getProgressValue = (status) => getStatusMeta(status).progress ?? 0;

export const getProgressColor = (status) => {
  const map = { pending: 'warning', approved: 'primary', rejected: 'error', in_progress: 'secondary', completed: 'success' };
  return map[status] || 'primary';
};

export const getCompletedReportsCount = (reports) =>
  reports.filter((report) => report.status === 'completed' || report.status === 'approved').length;