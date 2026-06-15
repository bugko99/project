export const FILTER_KEY = 'expertReports_filters';

export const defaultExpertReportFilters = { status: 'All', timeRange: '', year: '', search: '' };

export const loadSavedExpertReportFilters = () => {
  try {
    const saved = sessionStorage.getItem(FILTER_KEY);
    return saved ? JSON.parse(saved) : defaultExpertReportFilters;
  } catch {
    return defaultExpertReportFilters;
  }
};

export const saveExpertReportFilters = (filters) => {
  sessionStorage.setItem(FILTER_KEY, JSON.stringify(filters));
};

export const formatExpertReportDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};