import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import ProjectDetailsModal from '../../components/ProjectDetailsModal';
import { projectAPI } from '../../lib/api';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Stack,
  Chip,
  Divider,
  CircularProgress,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Pagination as MuiPagination,
  Button,
} from '@mui/material';
import {
  History as HistoryIcon,
  CheckCircle as ApprovedIcon,
  Cancel as RejectedIcon,
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  FilterAltOff as ResetIcon,
} from '@mui/icons-material';

export default function HistoryProject() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectAPI.getAll();
      const projectsData = response.data || response;
      setProjects(Array.isArray(projectsData) ? projectsData : []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const approvalHistory = useMemo(() => {
    return projects
      .filter((p) => p.status !== 'pending')
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  }, [projects]);

  const availableYears = useMemo(() => {
    const years = new Set();
    approvalHistory.forEach((p) => {
      years.add((new Date(p.updated_at).getFullYear() + 543).toString());
    });
    return [...years].sort((a, b) => b - a);
  }, [approvalHistory]);

  const filteredHistory = useMemo(() => {
    return approvalHistory.filter((item) => {
      const isRejected = item.status === 'rejected';
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'approved' && !isRejected) ||
        (statusFilter === 'rejected' && isRejected);
      const fiscalYear = (new Date(item.updated_at).getFullYear() + 543).toString();
      const matchesYear = yearFilter === 'all' || fiscalYear === yearFilter;
      const researcherName = item.researcher?.name || '';
      const matchesSearch =
        item.project_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        researcherName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesYear && matchesSearch;
    });
  }, [approvalHistory, statusFilter, yearFilter, searchQuery]);

  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
  const paginatedHistory = filteredHistory.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, yearFilter, searchQuery]);

  const handleViewDetails = (project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setYearFilter('all');
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || statusFilter !== 'all' || yearFilter !== 'all';

  return (
    <Layout>
      <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
        <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1.5}>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
              <IconButton onClick={() => navigate('/admin/projects')} sx={{ bgcolor: 'grey.100', flexShrink: 0 }}>
                <ArrowBackIcon />
              </IconButton>
              <HistoryIcon sx={{ color: 'primary.main', fontSize: 28, flexShrink: 0 }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography fontWeight={700} sx={{ fontSize: { xs: '1rem', sm: '1.25rem' }, lineHeight: 1.3 }}>
                  ประวัติการพิจารณาโครงการ
                </Typography>
                <Typography variant="body2" color="text.secondary">รายการโครงการที่ผ่านการพิจารณาแล้วทั้งหมด</Typography>
              </Box>
            </Stack>
            <Chip label={`${filteredHistory.length} รายการ`} color="primary" variant="outlined" />
          </Stack>
        </Paper>

        <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
            <TextField
              size="small"
              placeholder="ค้นหาชื่อโครงการ หรือ เจ้าของโครงการ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{ flex: 1, minWidth: 200, '& .MuiOutlinedInput-root': { bgcolor: 'grey.50' } }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>สถานะ</InputLabel>
              <Select value={statusFilter} label="สถานะ" onChange={(e) => setStatusFilter(e.target.value)}>
                <MenuItem value="all">ทั้งหมด</MenuItem>
                <MenuItem value="approved">อนุมัติ</MenuItem>
                <MenuItem value="rejected">ไม่อนุมัติ</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>ปีงบประมาณ</InputLabel>
              <Select value={yearFilter} label="ปีงบประมาณ" onChange={(e) => setYearFilter(e.target.value)}>
                <MenuItem value="all">ทั้งหมด</MenuItem>
                {availableYears.map((y) => (
                  <MenuItem key={y} value={y}>{y}</MenuItem>
                ))}
              </Select>
            </FormControl>
            {hasActiveFilters && (
              <Button size="small" variant="outlined" color="inherit" startIcon={<ResetIcon />} onClick={handleReset} sx={{ textTransform: 'none' }}>
                ล้างตัวกรอง
              </Button>
            )}
          </Stack>
        </Paper>

        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
              <CircularProgress size={32} />
              <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>กำลังโหลดข้อมูล...</Typography>
            </Box>
          ) : filteredHistory.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 10 }}>
              <HistoryIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body1" color="text.secondary">ไม่พบประวัติการพิจารณาตามเงื่อนไขที่ระบุ</Typography>
            </Box>
          ) : (
            <>
              {paginatedHistory.map((item, idx) => {
                const isRejected = item.status === 'rejected';
                return (
                  <Box key={item.project_id}>
                    {idx > 0 && <Divider />}
                    <Stack
                      direction="row"
                      alignItems="flex-start"
                      spacing={1.5}
                      sx={{
                        px: { xs: 2, sm: 3 },
                        py: 2,
                        '&:hover': { bgcolor: 'action.hover' },
                        cursor: 'pointer',
                        transition: '0.15s',
                      }}
                      onClick={() => handleViewDetails(item)}
                    >
                      <Avatar sx={{ width: 38, height: 38, bgcolor: isRejected ? 'error.light' : 'success.light', flexShrink: 0, mt: 0.25 }}>
                        {isRejected ? <RejectedIcon sx={{ fontSize: 20, color: 'error.main' }} /> : <ApprovedIcon sx={{ fontSize: 20, color: 'success.main' }} />}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                          <Typography variant="body2" fontWeight={600} sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.project_name}
                          </Typography>
                          <Typography variant="caption" color="text.disabled" sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
                            {new Date(item.updated_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}
                          </Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                          เจ้าของโครงการ: {item.researcher?.name || 'ไม่ระบุ'}
                        </Typography>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap" gap={0.5}>
                          <Chip label={`฿ ${Number(item.budget || 0).toLocaleString()}`} size="small" sx={{ fontFamily: 'monospace', fontWeight: 600, bgcolor: 'grey.50' }} />
                          <Chip label={item.funding_type === 'SF' ? 'ทุน 6 เดือน' : 'ทุน 12 เดือน'} size="small" variant="outlined" color="info" />
                          <Chip label={isRejected ? 'ไม่อนุมัติ' : 'อนุมัติ'} size="small" color={isRejected ? 'error' : 'success'} variant="outlined" />
                        </Stack>
                      </Box>
                    </Stack>
                  </Box>
                );
              })}

              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <MuiPagination
                    count={totalPages}
                    page={currentPage}
                    onChange={(e, page) => setCurrentPage(page)}
                    color="primary"
                    size="small"
                    showFirstButton
                    showLastButton
                  />
                </Box>
              )}
            </>
          )}
        </Paper>

        <ProjectDetailsModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} project={selectedProject} />
      </Box>
    </Layout>
  );
}
