export const getPeriodLabel = (period) => {
  switch (period) {
    case '6':
      return '6 เดือน';
    case '12':
      return '12 เดือน (ปิดโครงการ)';
    default:
      return period;
  }
};

export const isReportActionable = (report) => {
  if (!report) return false;
  return ['submitted', 'scheduled', 'expert_approved'].includes(report.status) ||
    (report.status === 'reviewing' && report.reviews?.length > 0);
};

export const getReportStatusMeta = (report) => {
  const status = report?.status;
  const hasExpertReview = report?.reviews && report.reviews.length > 0;

  if ((status === 'reviewing' && hasExpertReview) || status === 'expert_approved') {
    return {
      label: 'รออนุมัติขั้นสุดท้าย',
      color: 'default',
      variant: 'outlined',
      sx: { bgcolor: '#f3e8ff', color: '#7c3aed', fontWeight: 600 },
      iconKey: 'assignment',
    };
  }

  switch (status) {
    case 'approved':
      return { label: 'อนุมัติแล้ว', color: 'success', variant: 'outlined', iconKey: 'approve' };
    case 'rejected':
      return { label: 'ไม่อนุมัติ', color: 'error', variant: 'outlined', iconKey: 'reject' };
    case 'submitted':
      return { label: 'รอตรวจสอบเบื้องต้น', color: 'warning', variant: 'outlined', iconKey: 'pending' };
    case 'scheduled':
      return {
        label: 'นัดนำเสนอแล้ว',
        color: 'default',
        variant: 'standard',
        sx: { bgcolor: '#e0e7ff', color: '#4338ca', fontWeight: 600 },
        iconKey: 'schedule',
      };
    case 'reviewing':
      return { label: 'ส่งผู้ทรงฯ แล้ว', color: 'info', variant: 'outlined', iconKey: 'review' };
    default:
      return { label: 'Draft', color: 'default', variant: 'outlined', iconKey: null };
  }
};

export const getHistoryStatusLabel = (report) => {
  if (!report) return '-';

  if (report.status === 'rejected') return 'ไม่อนุมัติ';
  if (report.status === 'reviewing') return 'อนุมัติ (ส่งผู้ทรงฯ)';
  if (report.status === 'scheduled') return 'นัดนำเสนอ';
  if (report.status === 'expert_approved') return 'ผู้ทรงฯ อนุมัติ';
  return 'อนุมัติแล้ว';
};