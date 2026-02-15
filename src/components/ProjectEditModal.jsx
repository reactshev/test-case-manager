import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, CheckCircle } from 'lucide-react';
import './TestCaseModal.css';

const ProjectEditModal = ({ project, onSave, onClose }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    customer: '',
    status: 'active',
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        description: project.description || '',
        customer: project.customer || '',
        status: project.status || 'active',
      });
    }
  }, [project]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!project) return;

    const updatedProject = {
      ...project,
      ...formData,
      updatedAt: new Date().toISOString(),
    };

    onSave(updatedProject);
  };

  if (!project) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal project-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t('projects.edit')}</h2>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="project-name" className="form-label">
                {t('projects.name')}
              </label>
              <input
                id="project-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="project-description" className="form-label">
                {t('projects.description')}
              </label>
              <textarea
                id="project-description"
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row form-row-2">
            <div className="form-group">
              <label htmlFor="project-customer" className="form-label">
                {t('projects.customer')}
              </label>
              <input
                id="project-customer"
                name="customer"
                type="text"
                value={formData.customer}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="project-status" className="form-label">
                {t('projects.status')}
              </label>
              <select
                id="project-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="active">{t('projects.active')}</option>
                <option value="completed">{t('projects.completed')}</option>
                <option value="archived">{t('projects.archived')}</option>
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn btn-primary">
              <CheckCircle size={20} />
              {t('common.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectEditModal;

