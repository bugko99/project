import React from 'react';
import { useNavigate } from 'react-router-dom';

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

// Icons
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';

import Layout from '../../components/Layout';
import useExpertReports from './useExpertReports';
import { formatExpertReportDate } from './helpers';

export default function ExpertReports() {
  const navigate = useNavigate();
  const {
    loading,
    filters,
    handleFilterChange,
    handleResetFilters,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    projects,
  } = useExpertReports();

  return (
    <Layout title="จัดการรายงาน (Expert Reports)">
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
                    <MenuItem value="All">All Status</MenuItem>
                    <MenuItem value="To Review">To Review</MenuItem>
                    <MenuItem value="Reviewed">Reviewed</MenuItem>
                    <MenuItem value="No Reports">No Reports</MenuItem>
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

          {/* ── 2. Project Table ── */}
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
                          <TableCell>{formatExpertReportDate(project.submissionDate)}</TableCell>
                          <TableCell>{formatExpertReportDate(project.assessmentDate)}</TableCell>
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
    </Layout>
  );
}

