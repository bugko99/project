import { useEffect, useState } from 'react';
import { expertAPI } from '../../lib/api';
import { defaultExpertReportFilters, loadSavedExpertReportFilters, saveExpertReportFilters } from './helpers';

export default function useExpertReports() {
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(() => loadSavedExpertReportFilters());
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [projects, setProjects] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const projectsRes = await expertAPI.getProjects(filters);
      if (projectsRes.success) setProjects(projectsRes.data);
    } catch (error) {
      console.error('Error fetching expert data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  useEffect(() => {
    setPage(0);
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      saveExpertReportFilters(next);
      return next;
    });
  };

  const handleResetFilters = () => {
    saveExpertReportFilters(defaultExpertReportFilters);
    setFilters(defaultExpertReportFilters);
  };

  return {
    loading,
    filters,
    handleFilterChange,
    handleResetFilters,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    projects,
  };
}