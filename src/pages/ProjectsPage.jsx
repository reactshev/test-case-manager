import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  FileText,
  Calendar,
  User,
  Filter
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ProjectEditModal from '../components/ProjectEditModal';
import projectsData from '../data/projects.json';
import './ProjectsPage.css';

const ProjectsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingProject, setEditingProject] = useState(null);
  const itemsPerPage = 10;

  useEffect(() => {
    setProjects(projectsData.projects);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = 
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.customer.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProjects = filteredProjects.slice(startIndex, startIndex + itemsPerPage);

  const handleProjectClick = (projectId) => {
    navigate(`/repository?project=${projectId}`);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
  };

  const handleCloseEditModal = () => {
    setEditingProject(null);
  };

  const handleSaveProject = (updatedProject) => {
    setProjects((prev) => {
      const exists =
        updatedProject.id && prev.some((project) => project.id === updatedProject.id);

      if (exists) {
        return prev.map((project) =>
          project.id === updatedProject.id ? updatedProject : project
        );
      }

      const nextId =
        prev.length > 0
          ? (Math.max(...prev.map((project) => Number(project.id) || 0)) + 1).toString()
          : '1';

      const now = new Date().toISOString();

      const newProject = {
        id: nextId,
        createdAt: updatedProject.createdAt || now,
        updatedAt: updatedProject.updatedAt || now,
        executors: [],
        documentation: [],
        ...updatedProject,
        id: nextId,
      };

      return [newProject, ...prev];
    });

    setCurrentPage(1);
    setEditingProject(null);
  };

  const handleCreateProject = () => {
    const now = new Date().toISOString();

    const draftProject = {
      name: t('projects.newProjectName'),
      description: '',
      customer: '',
      createdAt: now,
      updatedAt: now,
      status: 'active',
      executors: [],
      documentation: [],
    };

    setEditingProject(draftProject);
  };

  const handleDeleteProject = (projectId) => {
    const confirmed = window.confirm(
      `${t('projects.delete')}?`
    );

    if (!confirmed) {
      return;
    }

    setProjects((prev) => prev.filter((project) => project.id !== projectId));
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'active': { label: t('projects.active'), class: 'badge-in-progress' },
      'completed': { label: t('projects.completed'), class: 'badge-ready' },
      'archived': { label: t('projects.archived'), class: 'badge-blocked' }
    };
    
    const statusInfo = statusMap[status] || statusMap.active;
    return <span className={`badge ${statusInfo.class}`}>{statusInfo.label}</span>;
  };

  return (
    <div className="page-container">
      <Navbar />
      
      <div className="page-content">
        <div className="page-header">
          <div className="header-content">
            <h1>{t('projects.title')}</h1>
            <p className="header-subtitle">
              Управление проектами функционального тестирования
            </p>
          </div>
          <button className="btn btn-primary" onClick={handleCreateProject}>
            <Plus size={20} />
            {t('projects.createProject')}
          </button>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder={t('projects.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <Filter size={20} />
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">Все статусы</option>
              <option value="active">{t('projects.active')}</option>
              <option value="completed">{t('projects.completed')}</option>
              <option value="archived">{t('projects.archived')}</option>
            </select>
          </div>
        </div>

        <div className="projects-table-container">
          <table>
            <thead>
              <tr>
                <th>{t('projects.name')}</th>
                <th>{t('projects.description')}</th>
                <th>{t('projects.customer')}</th>
                <th>{t('projects.createdAt')}</th>
                <th>{t('projects.updatedAt')}</th>
                <th>{t('projects.status')}</th>
                <th>{t('projects.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProjects.map(project => (
                <tr 
                  key={project.id}
                  onClick={() => handleProjectClick(project.id)}
                  className="project-row"
                >
                  <td>
                    <div className="project-name">
                      <FileText size={18} className="project-icon" />
                      <strong>{project.name}</strong>
                    </div>
                  </td>
                  <td>
                    <div className="project-description">
                      {project.description.substring(0, 80)}
                      {project.description.length > 80 && '...'}
                    </div>
                  </td>
                  <td>
                    <div className="customer-cell">
                      <User size={16} />
                      {project.customer}
                    </div>
                  </td>
                  <td>
                    <div className="date-cell">
                      <Calendar size={16} />
                      {formatDate(project.createdAt)}
                    </div>
                  </td>
                  <td>
                    <div className="date-cell">
                      <Calendar size={16} />
                      {formatDate(project.updatedAt)}
                    </div>
                  </td>
                  <td>
                    {getStatusBadge(project.status)}
                  </td>
                  <td>
                    <div className="action-buttons" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="btn-icon"
                        title={t('projects.edit')}
                        onClick={() => handleEditProject(project)}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        className="btn-icon"
                        title={t('projects.delete')}
                        onClick={() => handleDeleteProject(project.id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredProjects.length === 0 && (
            <div className="empty-state">
              <FileText size={48} className="empty-icon" />
              <p>{t('projects.noProjects')}</p>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button
              className="btn btn-secondary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
            >
              Предыдущая
            </button>
            <div className="pagination-info">
              Страница {currentPage} из {totalPages}
            </div>
            <button
              className="btn btn-secondary"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
            >
              Следующая
            </button>
          </div>
        )}
      </div>
      {editingProject && (
        <ProjectEditModal
          project={editingProject}
          onSave={handleSaveProject}
          onClose={handleCloseEditModal}
        />
      )}
    </div>
  );
};

export default ProjectsPage;
