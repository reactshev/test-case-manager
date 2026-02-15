import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { X, CheckCircle, Folder, List } from 'lucide-react';
import './TestCaseModal.css';

const AddTestCasesModal = ({ run, allTestCases, folders, onAdd, onClose }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState('manual'); // 'manual' | 'folder'
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState('');

  const projectId = run?.projectId;
  const alreadyInRun = useMemo(
    () => new Set((run?.testCases || []).map((tc) => tc.testCaseId)),
    [run]
  );

  const projectTestCases = useMemo(
    () => (allTestCases || []).filter((tc) => tc.projectId === projectId && !alreadyInRun.has(tc.id)),
    [allTestCases, projectId, alreadyInRun]
  );

  const projectFolders = useMemo(
    () => (folders || []).filter((f) => f.projectId === projectId),
    [folders, projectId]
  );

  const testCasesByFolder = useMemo(() => {
    if (!selectedFolderId) return [];
    return projectTestCases.filter((tc) => tc.folderId === selectedFolderId);
  }, [projectTestCases, selectedFolderId]);

  const handleToggleManual = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllManual = () => {
    if (selectedIds.length === projectTestCases.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(projectTestCases.map((tc) => tc.id));
    }
  };

  const handleAdd = () => {
    const idsToAdd = mode === 'manual' ? selectedIds : testCasesByFolder.map((tc) => tc.id);
    if (idsToAdd.length) {
      onAdd(idsToAdd);
      onClose();
    }
  };

  const canAdd =
    mode === 'manual' ? selectedIds.length > 0 : testCasesByFolder.length > 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal project-modal" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t('testRuns.addTestCases')}</h2>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{t('testRuns.addMethod')}</label>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn ${mode === 'manual' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setMode('manual')}
                >
                  <List size={18} />
                  {t('testRuns.addManually')}
                </button>
                <button
                  type="button"
                  className={`btn ${mode === 'folder' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setMode('folder')}
                >
                  <Folder size={18} />
                  {t('testRuns.addByFolder')}
                </button>
              </div>
            </div>
          </div>

          {mode === 'manual' && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">{t('testRuns.selectTestCases')}</label>
                {projectTestCases.length === 0 ? (
                  <p className="text-muted">{t('testRuns.noTestCasesInRun')}</p>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ marginBottom: '0.75rem' }}
                      onClick={handleSelectAllManual}
                    >
                      {selectedIds.length === projectTestCases.length ? t('testRuns.deselectAll') : t('testRuns.selectAll')}
                    </button>
                    <div
                      className="checkbox-group"
                      style={{
                        maxHeight: '280px',
                        overflowY: 'auto',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.75rem',
                      }}
                    >
                      {projectTestCases.map((tc) => (
                        <label
                          key={tc.id}
                          className="checkbox-label"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer',
                            padding: '0.5rem 0',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(tc.id)}
                            onChange={() => handleToggleManual(tc.id)}
                          />
                          <span className="font-mono" style={{ marginRight: '0.5rem' }}>{tc.id}</span>
                          <span>{tc.title}</span>
                        </label>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {mode === 'folder' && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="add-folder" className="form-label">
                  {t('testRuns.selectFolder')}
                </label>
                <select
                  id="add-folder"
                  value={selectedFolderId}
                  onChange={(e) => setSelectedFolderId(e.target.value)}
                >
                  <option value="">—</option>
                  {projectFolders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                {selectedFolderId && (
                  <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                    {t('testRuns.inFolderCount', { count: testCasesByFolder.length })}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('common.cancel')}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={!canAdd}
            >
              <CheckCircle size={20} />
              {t('common.add')} ({mode === 'manual' ? selectedIds.length : testCasesByFolder.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTestCasesModal;
