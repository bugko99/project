import { useEffect, useState } from 'react';
import { dashboardAPI } from '../../lib/api';
import { mapBudgetBySource, mapSummaryStats } from './helpers';

export default function useGuestHome() {
  const [filters, setFilters] = useState({ year: 'all', fundingSource: 'all', fundingType: 'all' });
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [summaryStats, setSummaryStats] = useState([]);
  const [budgetByYear, setBudgetByYear] = useState([]);
  const [budgetBySource, setBudgetBySource] = useState([]);
  const [projects, setProjects] = useState([]);
  const [totalPages, setTotalPages] = useState(0);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, projectsRes] = await Promise.all([
          dashboardAPI.getGuestStats(filters),
          dashboardAPI.getGuestProjects({ ...filters, page: currentPage, limit: 10 }),
        ]);

        if (statsRes.success) {
          setSummaryStats(mapSummaryStats(statsRes.data.summaryStats));
          setBudgetByYear(statsRes.data.budgetByYear);
          setBudgetBySource(mapBudgetBySource(statsRes.data.budgetBySource));
        }

        if (projectsRes.success) {
          setProjects(projectsRes.data.projects);
          setTotalPages(projectsRes.data.totalPages);
        }
      } catch (error) {
        console.error('Error fetching guest data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filters, currentPage]);

  return {
    filters,
    handleFilterChange,
    currentPage,
    setCurrentPage,
    loading,
    summaryStats,
    budgetByYear,
    budgetBySource,
    projects,
    totalPages,
  };
}