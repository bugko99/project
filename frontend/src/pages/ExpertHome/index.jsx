import { useNavigate } from 'react-router-dom';
import React from 'react';

// MUI
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import MuiCard from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MuiSelect from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import MuiButton from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import MuiTooltipComp from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';

import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import AttachFileIcon from '@mui/icons-material/AttachFile';


import Layout from '../../components/Layout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import useExpertHome from './useExpertHome';
import { formatExpertDate } from './helpers';

export default function ExpertHome() {
  const navigate = useNavigate();
  const {
    loading,
    selectedProject,
    isReviewModalOpen,
    setIsReviewModalOpen,
    reviewComment,
    setReviewComment,
    reviewAction,
    setReviewAction,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    stats,
    projects,
    filters,
    handleFilterChange,
    handleResetFilters,
    handleAssessClick,
    handleReviewSubmit,
  } = useExpertHome();

  // ── Stat card config ──
  const statCards = [
    { title: 'Total Reports', value: stats.totalReports, icon: <DescriptionOutlinedIcon />, iconBg: '#e3f2fd', iconColor: '#1976d2' },
    { title: 'Pending Review', value: stats.pendingReview, icon: <HourglassEmptyIcon />, iconBg: '#fff8e1', iconColor: '#f9a825' },
    { title: 'Reviewed', value: stats.reviewed, icon: <CheckCircleOutlineIcon />, iconBg: '#e8f5e9', iconColor: '#388e3c' },
  ];

  return (
    <Layout title="Expert Dashboard">
      <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
        <Stack spacing={3.5}>

          {/* ── 1. Filter Bar ── */}
          <MuiCard elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'visible' }}>
            <CardContent sx={{ p: { xs: 2, md: 3 }, '&:last-child': { pb: { xs: 2, md: 3 } } }}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'flex-end' }}>
                <FormControl size="small" sx={{ minWidth: 140 }}>
                  <InputLabel>Status</InputLabel>
                  <MuiSelect
                    label="Status"
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    sx={{ borderRadius: 1.5 }}
                  >
                    <MenuItem value="All">All</MenuItem>
                    <MenuItem value="To Review">To Review</MenuItem>
                    <MenuItem value="Reviewed">Reviewed</MenuItem>
                  </MuiSelect>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 140 }}>
                  <InputLabel>Time Range</InputLabel>
                  <MuiSelect
                    label="Time Range"
                    value={filters.timeRange}
                    onChange={(e) => handleFilterChange('timeRange', e.target.value)}
                    sx={{ borderRadius: 1.5 }}
                  >
                    <MenuItem value="">-</MenuItem>
                    <MenuItem value="6">6 เดือน</MenuItem>
                    <MenuItem value="12">12 เดือน</MenuItem>
                  </MuiSelect>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 130 }}>
                  <InputLabel>Year</InputLabel>
                  <MuiSelect
                    label="Year"
                    value={filters.year}
                    onChange={(e) => handleFilterChange('year', e.target.value)}
                    sx={{ borderRadius: 1.5 }}
                  >
                    <MenuItem value="">ทุกปี</MenuItem>
                    {['2564','2565','2566','2567','2568','2569'].map(y => (
                      <MenuItem key={y} value={y}>{y}</MenuItem>
                    ))}
                  </MuiSelect>
                </FormControl>

                <TextField
                  size="small"
                  placeholder="Search project..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  sx={{ flex: { md: 2 }, minWidth: 200, '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                <MuiButton
                  variant="outlined"
                  startIcon={<RestartAltIcon />}
                  onClick={handleResetFilters}
                  sx={{ borderRadius: 1.5, textTransform: 'none', whiteSpace: 'nowrap', minWidth: 100 }}
                >
                  Reset
                </MuiButton>
              </Stack>
            </CardContent>
          </MuiCard>

          {/* ── 2. Stat Cards ── */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' }, gap: { xs: 2, md: 2.5 } }}>
            {statCards.map((s) => (
              <MuiCard
                key={s.title}
                elevation={0}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 3,
                  transition: 'transform 0.18s, box-shadow 0.18s',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 6px 24px rgba(0,0,0,0.08)' },
                }}
              >
                <CardContent sx={{ p: { xs: 2, md: 2.5 }, '&:last-child': { pb: { xs: 2, md: 2.5 } } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500, mb: 0.5 }}>
                        {s.title}
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                        {s.value}
                      </Typography>
                    </Box>
                    <Box sx={{
                      bgcolor: s.iconBg,
                      color: s.iconColor,
                      borderRadius: 2,
                      width: 44,
                      height: 44,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {s.icon}
                    </Box>
                  </Stack>
                </CardContent>
              </MuiCard>
            ))}
          </Box>

          {/* ── 3. Project Table ── */}
          <MuiCard elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
            <Box sx={{ px: 3, pt: 2.5, pb: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                รายการรายงานที่ต้องตรวจสอบ
              </Typography>
            </Box>
            <CardContent sx={{ px: 0, pb: 0, '&:last-child': { pb: 0 } }}>
              <TableContainer>
                <Table size="medium">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell sx={{ fontWeight: 700, py: 1.5, pl: 3, color: 'text.secondary', fontSize: '0.8125rem' }}>Project Name</TableCell>
                      <TableCell sx={{ fontWeight: 700, py: 1.5, color: 'text.secondary', fontSize: '0.8125rem' }}>Fiscal Year</TableCell>
                      <TableCell sx={{ fontWeight: 700, py: 1.5, color: 'text.secondary', fontSize: '0.8125rem' }}>Researcher</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, py: 1.5, color: 'text.secondary', fontSize: '0.8125rem' }}>Reports</TableCell>
                      <TableCell sx={{ fontWeight: 700, py: 1.5, color: 'text.secondary', fontSize: '0.8125rem' }}>Submitted</TableCell>
                      <TableCell sx={{ fontWeight: 700, py: 1.5, color: 'text.secondary', fontSize: '0.8125rem' }}>Assessed</TableCell>
                      <TableCell sx={{ fontWeight: 700, py: 1.5, color: 'text.secondary', fontSize: '0.8125rem' }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, py: 1.5, pr: 3, color: 'text.secondary', fontSize: '0.8125rem' }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {projects.length > 0 ? (
                      projects.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((project) => (
                        <TableRow
                          key={project.id}
                          hover
                          sx={{ '&:last-child td': { borderBottom: 0 }, transition: 'background 0.12s' }}
                        >
                          <TableCell sx={{ pl: 3, fontWeight: 500, maxWidth: 260 }}>
                            <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                              {project.projectName}
                            </Typography>
                          </TableCell>
                          <TableCell>{project.fiscalYear}</TableCell>
                          <TableCell>{project.researcher}</TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                              <span>{project.reportCount}</span>
                              {project.reportPeriod && (
                                <Chip
                                  label={project.reportPeriod === '6' ? '6 เดือน' : '12 เดือน'}
                                  size="small"
                                  variant="outlined"
                                  color={project.reportPeriod === '6' ? 'info' : 'secondary'}
                                  sx={{ fontSize: 11, height: 20 }}
                                />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>{formatExpertDate(project.submissionDate)}</TableCell>
                          <TableCell>{formatExpertDate(project.assessmentDate)}</TableCell>
                          <TableCell>
                            <Chip
                              label={project.status}
                              size="small"
                              color={
                                project.status === 'To Review' ? 'warning'
                                : project.status === 'Reviewed' ? 'success'
                                : 'default'
                              }
                              variant="filled"
                              sx={{ fontWeight: 600, fontSize: '0.75rem', borderRadius: 1.5 }}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ pr: 3 }}>
                            <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                              <MuiTooltipComp title="ตรวจสอบไฟล์" arrow>
                                <span>
                                  <IconButton
                                    size="small"
                                    onClick={() => project.reportFile && window.open(`http://localhost:5000/${project.reportFile}`, '_blank')}
                                    disabled={!project.reportFile}
                                    sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}
                                  >
                                    <VisibilityOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </MuiTooltipComp>
                              <MuiTooltipComp title="Assess" arrow>
                                <span>
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => project.reportId && navigate(`/expert/report/${project.reportId}`)}
                                    disabled={project.status === 'No Reports'}
                                    sx={{ border: '1px solid', borderColor: 'primary.main', borderRadius: 1.5 }}
                                  >
                                    <RateReviewOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </MuiTooltipComp>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                          No projects found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              {projects.length > 10 && (
                <TablePagination
                  component="div"
                  count={projects.length}
                  page={page}
                  onPageChange={(e, newPage) => setPage(newPage)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                  rowsPerPageOptions={[10, 25, 50]}
                  labelRowsPerPage="แสดง:"
                  labelDisplayedRows={({ from, to, count }) => `${from}-${to} จาก ${count}`}
                  sx={{ borderTop: '1px solid', borderColor: 'grey.200' }}
                />
              )}
            </CardContent>
          </MuiCard>

        </Stack>
      </Box>

      <Dialog open={isReviewModalOpen} onOpenChange={setIsReviewModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Assess Report</DialogTitle>
          </DialogHeader>
          
          {selectedProject && (
            <Box sx={{ display: 'grid', gap: 2.5, py: 2, px: 1 }}>
              {/* Info rows */}
              {[
                { label: 'Project', value: selectedProject.projectName },
                { label: 'Researcher', value: selectedProject.researcher },
                { label: 'Report Period', value: selectedProject.reportPeriod === 'final' ? 'Final Report' : selectedProject.reportPeriod ? `${selectedProject.reportPeriod} Months` : '-' },
                { label: 'Submitted', value: formatExpertDate(selectedProject.submissionDate) },
              ].map((row) => (
                <Stack key={row.label} direction="row" spacing={2} alignItems="baseline">
                  <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 120, color: 'text.secondary', flexShrink: 0 }}>
                    {row.label}:
                  </Typography>
                  <Typography variant="body2">{row.value}</Typography>
                </Stack>
              ))}

              <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 120, color: 'text.secondary', flexShrink: 0 }}>
                  Status:
                </Typography>
                <Chip
                  label={selectedProject.reportStatus || 'N/A'}
                  size="small"
                  color={selectedProject.reportStatus === 'submitted' ? 'warning' : selectedProject.reportStatus === 'approved' ? 'success' : 'default'}
                  variant="filled"
                  sx={{ fontWeight: 600, borderRadius: 1.5 }}
                />
              </Stack>

              <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 120, color: 'text.secondary', flexShrink: 0 }}>
                  Report File:
                </Typography>
                {selectedProject.reportFile ? (
                  <MuiButton
                    variant="outlined"
                    size="small"
                    startIcon={<AttachFileIcon />}
                    href={`http://localhost:5000/${selectedProject.reportFile.replace(/\\/g, '/')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ textTransform: 'none', borderRadius: 1.5 }}
                  >
                    View attached file
                  </MuiButton>
                ) : (
                  <Typography variant="body2" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
                    No file attached
                  </Typography>
                )}
              </Stack>

              <Divider sx={{ my: 1 }} />

              {/* Assessment section */}
              <Box>
                <Label className="font-bold">Assessment Result</Label>
                <Stack direction="row" spacing={1.5} sx={{ mt: 1.5 }}>
                  <MuiButton
                    variant={reviewAction === 'approved' ? 'contained' : 'outlined'}
                    color="success"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => setReviewAction('approved')}
                    sx={{ flex: 1, borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                  >
                    Approve
                  </MuiButton>
                  <MuiButton
                    variant={reviewAction === 'rejected' ? 'contained' : 'outlined'}
                    color="error"
                    startIcon={<HighlightOffIcon />}
                    onClick={() => setReviewAction('rejected')}
                    sx={{ flex: 1, borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                  >
                    Reject (Revise)
                  </MuiButton>
                </Stack>

                {reviewAction && (
                  <Box sx={{ mt: 2.5 }}>
                    <Label htmlFor="comment" className="font-bold">
                      Expert Comment <span style={{ color: '#ef4444' }}>*</span>
                    </Label>
                    <Textarea
                      id="comment"
                      placeholder={reviewAction === 'approved' ? "Please provide comments for approval..." : "Please provide reasons for rejection..."}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={4}
                      style={{ marginTop: 8 }}
                    />
                  </Box>
                )}
              </Box>
            </Box>
          )}

          <DialogFooter>
            <Stack direction="row" spacing={1.5} justifyContent="flex-end">
              <MuiButton
                variant="outlined"
                onClick={() => setIsReviewModalOpen(false)}
                sx={{ borderRadius: 1.5, textTransform: 'none' }}
              >
                Cancel
              </MuiButton>
              <MuiButton
                variant="contained"
                onClick={handleReviewSubmit}
                disabled={!reviewAction || !reviewComment.trim()}
                color={reviewAction === 'approved' ? 'success' : reviewAction === 'rejected' ? 'error' : 'primary'}
                sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
              >
                Confirm Assessment
              </MuiButton>
            </Stack>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

