import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { researcherAPI, projectAPI } from '../../lib/api';
import { FolderOpen, FileText, CheckCircle, Clock, XCircle, Plus } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import Layout from '../../components/Layout';
import ResearcherFilterBar from '../../components/ResearcherFilterBar';
import DashboardStatCard from '../../components/DashboardStatCard';
import ProjectCard from '../../components/ProjectCard';
import ProjectTimelineRow from '../../components/ProjectTimelineRow';
import AddProjectModal from '../../components/AddProjectModal';

const STATUS_COLORS = {
  approved: '#10B981',
  pending: '#F59E0B',
  rejected: '#EF4444',
  in_progress: '#3B82F6',
  completed: '#8B5CF6',
  waiting_for_collection:('#F97316'),
  collected: '#14B8A6'
};

const STATUS_LABELS = {
  approved: 'อนุมัติแล้ว',
  pending: 'รอพิจารณา',
  rejected: 'ไม่อนุมัติ',
  in_progress: 'กำลังดำเนินการ',
  completed: 'เสร็จสิ้น',
  waiting_for_collection: 'รอรับเล่ม',
  collected: 'รับเล่มแล้ว'
};

export default function ResearcherHome() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'timeline'
  const [showAddModal, setShowAddModal] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  
  const FILTER_KEY = 'researcherHome_filters';
  const defaultFilters = { year: '', funding_type: '', status: '', reportRound: '' };
  const [filters, setFilters] = useState(() => {
    try {
      const saved = sessionStorage.getItem(FILTER_KEY);
      return saved ? JSON.parse(saved) : defaultFilters;
    } catch { return defaultFilters; }
  });

  const [filterOptions, setFilterOptions] = useState({
    years: [],
    fundingTypes: [],
    statuses: [],
    reportRounds: []
  });

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalReports: 0,
    approvedProjects: 0,
    pendingProjects: 0,
    rejectedProjects: 0
  });

  const [projectStatus, setProjectStatus] = useState([]);
  const [projects, setProjects] = useState([]);

  // Fetch filter options
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const response = await researcherAPI.getFilterOptions();
        if (response.success) {
          setFilterOptions({
            ...response.data,
            years: ['2564', '2565', '2566', '2567', '2568', '2569']
          });
        }
      } catch (error) {
        console.error('Error fetching filter options:', error);
      }
    };

    fetchFilterOptions();
  }, []);

  // Fetch all data
  const fetchData = async (currentFilters = filters) => {
    setLoading(true);
    try {
      const filterParams = {};
      if (currentFilters.year && currentFilters.year !== 'all') {
        filterParams.year = parseInt(currentFilters.year) - 543;
      }
      if (currentFilters.funding_type && currentFilters.funding_type !== 'all') {
        filterParams.funding_type = currentFilters.funding_type;
      }
      if (currentFilters.status && currentFilters.status !== 'all') {
        filterParams.status = currentFilters.status;
      }
      if (currentFilters.reportRound && currentFilters.reportRound !== 'all') {
        filterParams.reportRound = currentFilters.reportRound;
      }

      console.log('ResearcherHome Fetching with params:', filterParams);

      const [statsRes, statusRes, projectsRes] = await Promise.all([
        researcherAPI.getStats(filterParams),
        researcherAPI.getProjectStatus(filterParams),
        researcherAPI.getProjectsWithTimeline(filterParams)
      ]);

      if (statsRes.success) {
        setStats(statsRes.data);
      }

      if (statusRes.success) {
        setProjectStatus(statusRes.data);
      }

      if (projectsRes.success) {
        setProjects(projectsRes.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFilterChange = (newFilters) => {
    sessionStorage.setItem(FILTER_KEY, JSON.stringify(newFilters));
    setFilters(newFilters);
    fetchData(newFilters);
  };

  const handleResetFilters = () => {
    sessionStorage.setItem(FILTER_KEY, JSON.stringify(defaultFilters));
    setFilters(defaultFilters);
    fetchData(defaultFilters);
  };

  const handleProjectAdded = (newProject) => {
    // Refresh data after adding project
    fetchData();
    setShowAddModal(false);
    setProjectToEdit(null);
  };

  const handleEditProject = (project) => {
    setProjectToEdit(project);
    setShowAddModal(true);
  };

  const handleDeleteProject = async (project) => {
    if (window.confirm(`คุณต้องการลบโครงการ "${project.project_name}" ใช่หรือไม่?`)) {
      try {
        const response = await projectAPI.delete(project.project_id);
        if (response.success) {
          fetchData();
        }
      } catch (error) {
        console.error('Error deleting project:', error);
        alert('เกิดข้อผิดพลาดในการลบโครงการ');
      }
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setProjectToEdit(null);
  };

  // Prepare pie chart data
  const pieChartData = projectStatus.map(item => ({
    name: STATUS_LABELS[item.status] || item.status,
    value: parseInt(item.count),
    status: item.status
  }));

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    if (percent < 0.05) return null;

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="14"
        fontWeight="600"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">โครงการวิจัยของฉัน</h1>
            <p className="text-gray-600 mt-2">จัดการและติดตามความคืบหน้าโครงการวิจัย</p>
          </div>

          {/* Filter Bar */}
          <ResearcherFilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
            filterOptions={filterOptions}
          />

          {/* Statistics Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <DashboardStatCard
              title="โครงการทั้งหมด"
              value={stats.totalProjects}
              icon={FolderOpen}
              color="blue"
            />
            <DashboardStatCard
              title="รายงานทั้งหมด"
              value={stats.totalReports}
              icon={FileText}
              color="purple"
            />
            <DashboardStatCard
              title="อนุมัติแล้ว"
              value={stats.approvedProjects}
              icon={CheckCircle}
              color="green"
            />
            <DashboardStatCard
              title="รอพิจารณา"
              value={stats.pendingProjects}
              icon={Clock}
              color="orange"
            />
            <DashboardStatCard
              title="ไม่อนุมัติ"
              value={stats.rejectedProjects}
              icon={XCircle}
              color="red"
            />
          </div>

          {/* Pie Chart and Add Project Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Pie Chart */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800">สัดส่วนสถานะโครงการ</h3>
                <p className="text-sm text-gray-500">แสดงสถานะของโครงการทั้งหมด</p>
              </div>

              {pieChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={renderCustomLabel}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || '#6B7280'} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-gray-400">
                  <p>ไม่มีข้อมูลโครงการ</p>
                </div>
              )}
            </div>

            {/* Add New Project Panel */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg shadow-sm border-2 border-dashed border-blue-300 p-6 flex flex-col items-center justify-center text-center hover:border-blue-400 transition-colors">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
                <Plus className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">เพิ่มโครงการใหม่</h3>
              <p className="text-sm text-gray-600 mb-6">
                สร้างโครงการวิจัยใหม่และเริ่มต้นการติดตามผล
              </p>
              <button 
                onClick={() => setShowAddModal(true)}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
              >
                เพิ่มโครงการ
              </button>
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              โครงการทั้งหมด ({projects.length})
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                แสดงแบบการ์ด
              </button>
              <button
                onClick={() => setViewMode('timeline')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  viewMode === 'timeline'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                แสดงแบบไทม์ไลน์
              </button>
            </div>
          </div>

          {/* Projects Display */}
          {projects.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <FolderOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">ยังไม่มีโครงการ</p>
              <button 
                onClick={() => setShowAddModal(true)}
                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                เพิ่มโครงการแรก
              </button>
            </div>
          ) : (
            <div className={viewMode === 'cards' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
              {viewMode === 'cards'
                ? projects.map((project) => (
                    <ProjectCard 
                      key={project.project_id} 
                      project={project} 
                      onEdit={handleEditProject}
                      onDelete={handleDeleteProject}
                    />
                  ))
                : projects.map((project) => (
                    <ProjectTimelineRow key={project.project_id} project={project} />
                  ))
              }
            </div>
          )}

      {/* Add Project Modal */}
      <AddProjectModal 
        isOpen={showAddModal}
        onClose={handleCloseModal}
        onSuccess={handleProjectAdded}
        projectToEdit={projectToEdit}
      />
    </Layout>
  );
}

