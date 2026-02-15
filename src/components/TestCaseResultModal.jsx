import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, CheckCircle } from 'lucide-react';
import './TestCaseModal.css';

const TestCaseResultModal = ({ testCaseEntry, testCaseTitle, onSave, onClose }) => {
  const { t } = useTranslation();
  const [actualResult, setActualResult] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (testCaseEntry) {
      setActualResult(testCaseEntry.actualResult || '');
      setComment(testCaseEntry.comment || '');
    }
  }, [testCaseEntry]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...testCaseEntry, actualResult, comment });
    onClose();
  };

  if (!testCaseEntry) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal project-modal" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t('testRuns.actualResult')} / {t('testRuns.comment')}</h2>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        {testCaseTitle && (
          <p style={{ padding: '0 1.5rem', marginBottom: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            {testCaseTitle}
          </p>
        )}
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{t('testRuns.actualResult')}</label>
              <textarea
                rows="3"
                value={actualResult}
                onChange={(e) => setActualResult(e.target.value)}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{t('testRuns.comment')}</label>
              <textarea
                rows="2"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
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

export default TestCaseResultModal;
