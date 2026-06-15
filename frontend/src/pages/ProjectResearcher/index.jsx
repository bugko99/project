import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { researcherAPI, projectAPI } from '../../lib/api';
import { FolderOpen, Plus, LayoutGrid, LayoutList } from 'lucide-react';
import Layout from '../../components/Layout';
import ProjectCard from '../../components/ProjectCard';
import ProjectTimelineRow from '../../components/ProjectTimelineRow';
import AddProjectModal from '../../components/AddProjectModal';
import ResearcherFilterBar from '../../components/ResearcherFilterBar';

export default function ProjectResearcher() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [projects, setProjects] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'timeline'
  
  const FILTER_KEY = 'projectResearcher_filters';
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

  // Fetch projects
  const fetchProjects = async (currentFilters = filters) => {
    setLoading(true);
    try {
      console.log('--- FETCH PROJECTS START ---');
      console.log('Current Filters to use:', currentFilters);
      
      const filterParams = {};
      
      // Use currentFilters directly to avoid stale state issues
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

      console.log('Computed Filter Params:', JSON.stringify(filterParams));
      
      const response = await researcherAPI.getProjectsWithTimeline(filterParams);
      console.log('API Response received, Count:', response.data?.length);

      if (response.success) {
        setProjects(response.data);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []); // Remove filters from dependency to prevent double fetch

  const handleFilterChange = (newFilters) => {
    sessionStorage.setItem(FILTER_KEY, JSON.stringify(newFilters));
    setFilters(newFilters);
    fetchProjects(newFilters);
  };

  const handleResetFilters = () => {
    sessionStorage.setItem(FILTER_KEY, JSON.stringify(defaultFilters));
    setFilters(defaultFilters);
    fetchProjects(defaultFilters);
  };

  const handleProjectAdded = () => {
    fetchProjects(filters); // Use current filters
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
          fetchProjects();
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

  const handleViewDetails = (project) => {
    navigate(`/researcher/projects/${project.project_id}/report`);
  };

  return (
    <Layout>
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">จัดการโครงการวิจัย</h1>
              <p className="text-gray-600 mt-2">รายการโครงการวิจัยทั้งหมดของคุณ</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-white border border-gray-200 rounded-lg p-1 flex items-center">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid' 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  title="มุมมองตาราง"
                >
                  <LayoutGrid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('timeline')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'timeline' 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  title="มุมมองไทม์ไลน์"
                >
                  <LayoutList className="w-5 h-5" />
                </button>
              </div>
              <button 
                onClick={() => setShowAddModal(true)}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
              >
                <Plus className="w-5 h-5" />
                เพิ่มโครงการใหม่
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <ResearcherFilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
            filterOptions={filterOptions}
          />

          {/* Projects Display */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : projects.length === 0 ? (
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
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <div key={project.project_id} onClick={() => handleViewDetails(project)} className="cursor-pointer">
                  <ProjectCard 
                    project={project} 
                    onViewDetails={() => handleViewDetails(project)}
                    onEdit={(p, e) => {
                      // Prevent navigation when clicking edit
                      e.stopPropagation();
                      handleEditProject(p);
                    }}
                    onDelete={(p, e) => {
                      // Prevent navigation when clicking delete
                      e.stopPropagation();
                      handleDeleteProject(p);
                    }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map((project) => (
                <ProjectTimelineRow 
                  key={project.project_id} 
                  project={project}
                  onViewDetails={handleViewDetails}
                />
              ))}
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

