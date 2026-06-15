export const FILTER_KEY = 'expertHome_filters';

export const defaultExpertFilters = { status: 'All', timeRange: '', year: '', search: '' };

export const loadSavedExpertFilters = () => {
  try {
    const saved = sessionStorage.getItem(FILTER_KEY);
    return saved ? JSON.parse(saved) : defaultExpertFilters;
  } catch {
    return defaultExpertFilters;
  }
};

export const saveExpertFilters = (filters) => {
  sessionStorage.setItem(FILTER_KEY, JSON.stringify(filters));
};

export const formatExpertDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};