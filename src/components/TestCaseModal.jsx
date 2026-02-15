import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Plus, Trash2, Clock, CheckCircle } from 'lucide-react';
import './TestCaseModal.css';

const TestCaseModal = ({ testCase, onSave, onClose }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    precondition: '',
    steps: [''],
    expectedResult: '',
    actualResult: '',
    postcondition: '',
    isAutomated: false,
    comment: '',
    status: 'new'
  });

  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    if (testCase) {
      setFormData({
        title: testCase.title || '',
        description: testCase.description || '',
        precondition: testCase.precondition || '',
        steps: testCase.steps || [''],
        expectedResult: testCase.expectedResult || '',
        actualResult: testCase.actualResult || '',
        postcondition: testCase.postcondition || '',
        isAutomated: testCase.isAutomated || false,
        comment: testCase.comment || '',
        status: testCase.status || 'new'
      });
    }
  }, [testCase]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleStepChange = (index, value) => {
    const newSteps = [...formData.steps];
    newSteps[index] = value;
    setFormData(prev => ({ ...prev, steps: newSteps }));
  };

  const addStep = () => {
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, '']
    }));
  };

  const removeStep = (index) => {
    if (formData.steps.length > 1) {
      const newSteps = formData.steps.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, steps: newSteps }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal testcase-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{testCase ? t('testCase.editTitle') : t('testCase.createTitle')}</h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-tabs">
          <button
            className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            Детали тест-кейса
          </button>
          {testCase && (
            <button
              className={`tab-button ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              {t('testCase.history')}
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {activeTab === 'details' ? (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="title" className="form-label required">
                    {t('testCase.name')}
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="Введите название тест-кейса"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="description" className="form-label">
                    {t('testCase.description')}
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Краткое описание тест-кейса"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="precondition" className="form-label">
                    {t('testCase.precondition')}
                  </label>
                  <textarea
                    id="precondition"
                    name="precondition"
                    value={formData.precondition}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Условия, которые должны быть выполнены перед началом теста"
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="steps-header">
                  <label className="form-label">{t('testCase.steps')}</label>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={addStep}
                  >
                    <Plus size={16} />
                    {t('testCase.addStep')}
                  </button>
                </div>
                
                <div className="steps-list">
                  {formData.steps.map((step, index) => (
                    <div key={index} className="step-item">
                      <span className="step-number">{index + 1}</span>
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => handleStepChange(index, e.target.value)}
                        placeholder={`${t('testCase.step')} ${index + 1}`}
                        className="step-input"
                      />
                      {formData.steps.length > 1 && (
                        <button
                          type="button"
                          className="btn-icon btn-remove"
                          onClick={() => removeStep(index)}
                          title="Удалить шаг"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-row form-row-2">
                <div className="form-group">
                  <label htmlFor="expectedResult" className="form-label">
                    {t('testCase.expectedResult')}
                  </label>
                  <textarea
                    id="expectedResult"
                    name="expectedResult"
                    value={formData.expectedResult}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Ожидаемый результат выполнения теста"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="actualResult" className="form-label">
                    {t('testCase.actualResult')}
                  </label>
                  <textarea
                    id="actualResult"
                    name="actualResult"
                    value={formData.actualResult}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Фактический результат (заполняется после выполнения)"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="postcondition" className="form-label">
                    {t('testCase.postcondition')}
                  </label>
                  <textarea
                    id="postcondition"
                    name="postcondition"
                    value={formData.postcondition}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Действия после завершения теста"
                  />
                </div>
              </div>

              <div className="form-row form-row-2">
                <div className="form-group">
                  <label htmlFor="status" className="form-label">
                    {t('repository.status')}
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="new">{t('repository.new')}</option>
                    <option value="in_progress">{t('repository.inProgress')}</option>
                    <option value="ready">{t('repository.ready')}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="checkbox-label-modal">
                    <input
                      type="checkbox"
                      name="isAutomated"
                      checked={formData.isAutomated}
                      onChange={handleChange}
                    />
                    <span>{t('testCase.isAutomated')}</span>
                  </label>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="comment" className="form-label">
                    {t('testCase.comment')}
                  </label>
                  <textarea
                    id="comment"
                    name="comment"
                    value={formData.comment}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Дополнительные комментарии"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="history-tab">
              {testCase && testCase.history && testCase.history.length > 0 ? (
                <div className="history-list">
                  {testCase.history.map((item, index) => (
                    <div key={index} className="history-item">
                      <div className="history-icon">
                        <Clock size={16} />
                      </div>
                      <div className="history-content">
                        <div className="history-action">{item.action}</div>
                        <div className="history-meta">
                          <span className="history-user">{item.user}</span>
                          <span className="history-date">
                            {new Date(item.date).toLocaleString('ru-RU')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>История изменений пуста</p>
                </div>
              )}
            </div>
          )}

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

export default TestCaseModal;
