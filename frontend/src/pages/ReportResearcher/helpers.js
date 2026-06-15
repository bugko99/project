export const REPORT_STEPS = [
  { id: '6', label: '6 เดือน', description: 'รายงานความก้าวหน้า 6 เดือน' },
  { id: '12', label: '12 เดือน', description: 'รายงานความก้าวหน้า 12 เดือน (ปิดโครงการ)' },
];

export const getStepStatus = (project, stepId) => {
  const report = project?.Reports?.find((item) => item.period === stepId && item.status !== 'cancelled');

  if (report && (report.status === 'approved' || report.status === 'submitted')) return 'completed';

  const stepIndex = REPORT_STEPS.findIndex((step) => step.id === stepId);
  if (stepIndex === 0) {
    return report ? 'completed' : 'current';
  }

  const prevStepId = REPORT_STEPS[stepIndex - 1].id;
  const prevReport = project?.Reports?.find((item) => item.period === prevStepId);

  if (prevReport && prevReport.status === 'approved') {
    return report ? 'completed' : 'current';
  }

  return 'upcoming';
};

export const getNextReportTitle = (project, currentStep) => {
  const isProjectPending = project?.status !== 'collected';
  const isWaitingForReview = !currentStep && project?.Reports?.some((report) => report.status === 'submitted');

  return isProjectPending
    ? 'โครงการยังไม่ได้รับเล่ม'
    : currentStep
      ? `NEXT REPORT ${currentStep.label}`
      : isWaitingForReview
        ? 'WAITING FOR REVIEW'
        : 'ALL REPORTS COMPLETED';
};