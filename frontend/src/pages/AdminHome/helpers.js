export const getInitialDate = () => new Date().toISOString().split('T')[0];

export const getInitialTime = () => new Date().toTimeString().split(' ')[0].substring(0, 5);

export const getFilterYears = () => {
  const currentYear = new Date().getFullYear();
  const years = [];

  for (let i = currentYear + 1; i >= currentYear - 4; i--) {
    years.push(i + 543);
  }

  return years;
};

export const filterProjects = (projects, searchQuery, statusFilter) => {
  let result = [...projects];

  if (searchQuery) {
    const lowerQuery = searchQuery.toLowerCase();
    result = result.filter((project) =>
      (project.project_name || '').toLowerCase().includes(lowerQuery) ||
      (project.researcher?.name || '').toLowerCase().includes(lowerQuery)
    );
  }

  if (statusFilter !== 'all') {
    result = result.filter((project) => project.status === statusFilter);
  }

  return result;
};

export const calculateStats = (projects, isSixMonth) => {
  if (!projects) {
    return {
      waitAppt: 0,
      waitExpert: 0,
      waitPickup: 0,
      pickedUpOrEditing: 0,
      waitReview: 0,
      completed: 0,
    };
  }

  const targetPeriod = isSixMonth ? '6' : '12';

  const completedCount = projects.filter((project) => {
    const reports = project.Reports || project.reports || [];
    const hasApprovedReport = reports.some(
      (report) => report.period === targetPeriod && report.status === 'approved'
    );

    if (hasApprovedReport) return true;
    if (!isSixMonth && project.status === 'completed') return true;
    return false;
  }).length;

  const activeProjects = projects.filter((project) => project.status !== 'completed');
  const relevantActive = activeProjects.filter((project) => {
    const isSF = project.funding_type === 'SF';
    return isSixMonth ? isSF : !isSF;
  });

  return {
    waitAppt: relevantActive.filter((project) => project.status === 'approved').length,
    waitExpert: relevantActive.filter((project) => project.status === 'pending').length,
    waitPickup: relevantActive.filter((project) => project.status === 'waiting_for_collection').length,
    pickedUpOrEditing: relevantActive.filter((project) => project.status === 'rejected' || project.status === 'collected').length,
    waitReview: relevantActive.filter((project) => project.status === 'in_progress').length,
    completed: completedCount,
  };
};
