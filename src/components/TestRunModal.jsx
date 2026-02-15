import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, CheckCircle } from 'lucide-react';
import './TestCaseModal.css';

const TestRunModal = ({ run, projects, users, onSave, onClose }) => {
  const { t } = useTranslation();
  const isEdit = !!run?.id;
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    projectId: '',
    status: 'planned',
    assignedTo: [],
  });

  useEffect(() => {
    if (run) {
      setFormData({
        name: run.name || '',
        description: run.description || '',
        projectId: run.projectId || '',
        status: run.status || 'planned',
        assignedTo: run.assignedTo ? [...run.assignedTo] : [],
      });
    } else {
      setFormData({
        name: '',
        description: '',
        projectId: projects?.[0]?.id || '',
        status: 'planned',
        assignedTo: [],
      });
    }
  }, [run, projects]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAssignedToggle = (userId) => {
    setFormData((prev) => {
      const next = prev.assignedTo.includes(userId)
        ? prev.assignedTo.filter((id) => id !== userId)
        : [...prev.assignedTo, userId];
      return { ...prev, assignedTo: next };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEdit) {
      onSave({ ...run, ...formData });
    } else {
      onSave({
        id: `RUN${String(Date.now()).slice(-6)}`,
        ...formData,
        createdAt: new Date().toISOString(),
        startedAt: null,
        completedAt: null,
        testCases: [],
      });
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal project-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? t('testRuns.editRun') : t('testRuns.createRun')}</h2>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="run-name" className="form-label">
                {t('testRuns.name')}
              </label>
              <input
                id="run-name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="run-description" className="form-label">
                {t('testRuns.description')}
              </label>
              <textarea
                id="run-description"
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="run-project" className="form-label">
                {t('testRuns.project')}
              </label>
              <select
                id="run-project"
                name="projectId"
                required
                value={formData.projectId}
                onChange={handleChange}
                disabled={isEdit}
              >
                <option value="">—</option>
                {(projects || []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {isEdit && (
                <span className="form-hint" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  {t('testRuns.projectLockedHint')}
                </span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{t('testRuns.status')}</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="planned">{t('testRuns.planned')}</option>
                <option value="in_progress">{t('testRuns.inProgress')}</option>
                <option value="completed">{t('testRuns.completed')}</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{t('testRuns.assignedTo')}</label>
              <div className="checkbox-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {(users || []).map((u) => (
                  <label key={u.id} className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.assignedTo.includes(u.id)}
                      onChange={() => handleAssignedToggle(u.id)}
                    />
                    <span>{u.fullName} ({u.username})</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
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

export default TestRunModal;
