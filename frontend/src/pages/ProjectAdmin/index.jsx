import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import ProjectDetailsModal from '../../components/ProjectDetailsModal';
import { projectAPI } from '../../lib/api';
import { toast } from 'sonner';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Button,
  TextField,
  Stack,
  Chip,
  InputAdornment,
  CircularProgress,
  Badge,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Grid,
  Pagination as MuiPagination,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  HourglassEmpty as PendingIcon,
  Description as FileTextIcon,
  Person as PersonIcon,
  AttachMoney as MoneyIcon,
  CalendarMonth as CalendarIcon,
  FilterAltOff as ResetIcon,
  Visibility as ViewIcon,
  Inbox as InboxIcon,
  Grading as GradingIcon,
  History as HistoryIcon,
  CheckCircle as ApprovedIcon,
  Cancel as RejectedIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';

export default function ProjectAdmin() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filters
  const [searchName, setSearchName] = useState('');
  const [searchResearcher, setSearchResearcher] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [fundingFilter, setFundingFilter] = useState('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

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

  // Only pending projects
  const pendingProjects = useMemo(() => {
    return projects.filter(p => p.status === 'pending');
  }, [projects]);

  // Apply filters on pending projects
  const filteredProjects = useMemo(() => {
    return pendingProjects.filter(project => {
      const fiscalYear = new Date(project.created_at).getFullYear() + 543;
      const matchesYear = yearFilter === 'all' || fiscalYear.toString() === yearFilter;
      const matchesFunding = fundingFilter === 'all' || project.funding_type === fundingFilter;
      const researcherName = project.researcher?.name || '';
      const matchesResearcher = researcherName.toLowerCase().includes(searchResearcher.toLowerCase());
      const matchesName = project.project_name.toLowerCase().includes(searchName.toLowerCase());
      return matchesYear && matchesFunding && matchesResearcher && matchesName;
    });
  }, [pendingProjects, yearFilter, fundingFilter, searchResearcher, searchName]);

  // Available years from pending projects
  const availableYears = useMemo(() => {
    const years = new Set();
    pendingProjects.forEach(p => {
      years.add((new Date(p.created_at).getFullYear() + 543).toString());
    });
    return [...years].sort((a, b) => b - a);
  }, [pendingProjects]);

  // Pagination
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const paginatedProjects = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleViewDetails = (project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const handleApprove = async (projectId, expertIds) => {
    try {
      await projectAPI.approve(projectId, expertIds);
      toast.success('อนุมัติโครงการเรียบร้อยแล้ว');
      fetchProjects();
    } catch (error) {
      console.error('Approve error:', error);
      toast.error('เกิดข้อผิดพลาดในการอนุมัติโครงการ');
    }
  };

  const handleReject = async (projectId, formData) => {
    try {
      await projectAPI.reject(projectId, formData);
      toast.success('บันทึกผลการพิจารณาเรียบร้อยแล้ว');
      fetchProjects();
    } catch (error) {
      console.error('Reject error:', error);
      toast.error('เกิดข้อผิดพลาดในการปฏิเสธโครงการ');
    }
  };

  const handleReset = () => {
    setSearchName('');
    setSearchResearcher('');
    setYearFilter('all');
    setFundingFilter('all');
    setCurrentPage(1);
  };

  const hasActiveFilters = searchName || searchResearcher || yearFilter !== 'all' || fundingFilter !== 'all';

  // Approval history (all reviewed projects), sorted newest first
  const approvalHistory = useMemo(() => {
    return projects
      .filter(p => p.status !== 'pending')
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  }, [projects]);

  const displayedHistory = approvalHistory.slice(0, 5);

  return (
    <Layout>
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        {/* ===== Header ===== */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
            color: 'white',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 52, height: 52 }}>
              <GradingIcon sx={{ fontSize: 28 }} />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={700}>
                พิจารณาอนุมัติโครงการ
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                ตรวจสอบและอนุมัติโครงการที่นักวิจัยส่งเข้ามา
              </Typography>
            </Box>
            <Badge
              badgeContent={pendingProjects.length}
              color="error"
              max={99}
              sx={{ '& .MuiBadge-badge': { fontSize: 14, height: 26, minWidth: 26, borderRadius: 13 } }}
            >
              <Chip
                icon={<PendingIcon sx={{ color: 'white !important' }} />}
                label="รอพิจารณา"
                sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600, px: 1 }}
              />
            </Badge>
          </Stack>
        </Paper>

        {/* ===== Filters ===== */}
        <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                label="ค้นหาชื่อโครงการ"
                placeholder="ชื่อโครงการ..."
                value={searchName}
                onChange={e => { setSearchName(e.target.value); setCurrentPage(1); }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 20, color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                label="ค้นหานักวิจัย"
                placeholder="ชื่อนักวิจัย..."
                value={searchResearcher}
                onChange={e => { setSearchResearcher(e.target.value); setCurrentPage(1); }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ fontSize: 20, color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>ปีงบประมาณ</InputLabel>
                <Select
                  value={yearFilter}
                  label="ปีงบประมาณ"
                  onChange={e => { setYearFilter(e.target.value); setCurrentPage(1); }}
                >
                  <MenuItem value="all">ทั้งหมด</MenuItem>
                  {availableYears.map(y => (
                    <MenuItem key={y} value={y}>{y}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>ประเภททุน</InputLabel>
                <Select
                  value={fundingFilter}
                  label="ประเภททุน"
                  onChange={e => { setFundingFilter(e.target.value); setCurrentPage(1); }}
                >
                  <MenuItem value="all">ทั้งหมด</MenuItem>
                  <MenuItem value="SF">Short-term</MenuItem>
                  <MenuItem value="FF">Full Funding</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4} md={2}>
              <Button
                fullWidth
                variant="outlined"
                color="inherit"
                startIcon={<ResetIcon />}
                onClick={handleReset}
                disabled={!hasActiveFilters}
                sx={{ height: 40 }}
              >
                ล้างค่า
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* ===== Content ===== */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress />
          </Box>
        ) : filteredProjects.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              py: 10,
              textAlign: 'center',
              borderRadius: 3,
              border: '2px dashed',
              borderColor: 'divider',
            }}
          >
            <InboxIcon sx={{ fontSize: 72, color: 'action.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" fontWeight={600}>
              {hasActiveFilters ? 'ไม่พบโครงการที่ตรงกับตัวกรอง' : 'ไม่มีโครงการรอพิจารณา'}
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>
              {hasActiveFilters
                ? 'ลองเปลี่ยนเงื่อนไขการค้นหาใหม่'
                : 'โครงการทั้งหมดได้รับการพิจารณาแล้ว'}
            </Typography>
            {hasActiveFilters && (
              <Button variant="text" startIcon={<ResetIcon />} onClick={handleReset} sx={{ mt: 2 }}>
                ล้างตัวกรอง
              </Button>
            )}
          </Paper>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              แสดง {paginatedProjects.length} จาก {filteredProjects.length} โครงการที่รอพิจารณา
            </Typography>

            <Grid container spacing={2.5}>
              {paginatedProjects.map(project => {
                const fiscalYear = new Date(project.created_at).getFullYear() + 543;
                const submittedDate = new Date(project.created_at).toLocaleDateString('th-TH', {
                  day: 'numeric',
                  month: 'short',
                  year: '2-digit',
                });

                return (
                  <Grid item xs={12} sm={6} md={4} key={project.project_id}>
                    <Card
                      elevation={0}
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 3,
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          borderColor: 'warning.main',
                          transform: 'translateY(-3px)',
                          boxShadow: '0 8px 24px rgba(245, 158, 11, 0.15)',
                        },
                      }}
                    >
                      <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                        {/* Top row: chip + date */}
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                          <Chip
                            icon={<PendingIcon sx={{ fontSize: 16 }} />}
                            label="รอพิจารณา"
                            color="warning"
                            size="small"
                            variant="outlined"
                          />
                          <Typography variant="caption" color="text.disabled">
                            {submittedDate}
                          </Typography>
                        </Stack>

                        {/* Project name */}
                        <Typography
                          variant="subtitle2"
                          fontWeight={700}
                          sx={{
                            mb: 1.5,
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            lineHeight: 1.5,
                            minHeight: '3em',
                          }}
                        >
                          {project.project_name}
                        </Typography>

                        {/* Info rows */}
                        <Stack spacing={0.8} sx={{ flex: 1 }}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <PersonIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {project.researcher?.name || 'ไม่ระบุ'}
                            </Typography>
                          </Stack>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <MoneyIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                            <Typography variant="caption" color="text.secondary">
                              {project.funding_type === 'SF' ? 'Short-term' : 'Full Funding'}
                              {project.budget ? ` • ${Number(project.budget).toLocaleString()} บาท` : ''}
                            </Typography>
                          </Stack>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <CalendarIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                            <Typography variant="caption" color="text.secondary">
                              ปีงบประมาณ {fiscalYear}
                            </Typography>
                          </Stack>
                        </Stack>

                        {/* Action button */}
                        <Button
                          fullWidth
                          variant="contained"
                          size="small"
                          startIcon={<ViewIcon />}
                          onClick={() => handleViewDetails(project)}
                          sx={{
                            mt: 2,
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 600,
                            background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                            '&:hover': { background: 'linear-gradient(135deg, #d97706 0%, #dc2626 100%)' },
                          }}
                        >
                          พิจารณาโครงการ
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <MuiPagination
                  count={totalPages}
                  page={currentPage}
                  onChange={(_, page) => setCurrentPage(page)}
                  color="primary"
                  shape="rounded"
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </>
        )}

        {/* ===== Approval History ===== */}
        {approvalHistory.length > 0 && (
          <Paper elevation={0} sx={{ mt: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 3, py: 2, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider' }}>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <HistoryIcon sx={{ color: 'text.secondary' }} />
                <Typography variant="subtitle1" fontWeight={700}>ประวัติการพิจารณา</Typography>
                <Chip label={approvalHistory.length} size="small" color="default" />
              </Stack>
              <Button
                size="small"
                onClick={() => navigate('/admin/projects/history')}
                endIcon={<ArrowForwardIcon />}
                sx={{ textTransform: 'none' }}
              >
                ดูทั้งหมด ({approvalHistory.length})
              </Button>
            </Stack>

            {displayedHistory.map((item, idx) => {
              const isRejected = item.status === 'rejected';
              return (
                <Box key={item.project_id}>
                  {idx > 0 && <Divider />}
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={2}
                    sx={{ px: 3, py: 1.5, '&:hover': { bgcolor: 'action.hover' }, cursor: 'pointer', transition: '0.15s' }}
                    onClick={() => handleViewDetails(item)}
                  >
                    <Avatar sx={{ width: 34, height: 34, bgcolor: isRejected ? 'error.light' : 'success.light' }}>
                      {isRejected
                        ? <RejectedIcon sx={{ fontSize: 18, color: 'error.main' }} />
                        : <ApprovedIcon sx={{ fontSize: 18, color: 'success.main' }} />}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>{item.project_name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.researcher?.name || 'ไม่ระบุ'}
                      </Typography>
                    </Box>
                    <Chip
                      label={isRejected ? 'ไม่อนุมัติ' : 'อนุมัติ'}
                      size="small"
                      color={isRejected ? 'error' : 'success'}
                      variant="outlined"
                    />
                    <Typography variant="caption" color="text.disabled" sx={{ minWidth: 70, textAlign: 'right' }}>
                      {new Date(item.updated_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}
                    </Typography>
                  </Stack>
                </Box>
              );
            })}
          </Paper>
        )}

        {/* Modal */}
        <ProjectDetailsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          project={selectedProject}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      </Box>
    </Layout>
  );
}