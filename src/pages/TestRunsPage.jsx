import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import {
  Plus,
  PlayCircle,
  Clock,
  Calendar,
  User,
  CheckCircle,
  FileText,
  ChevronRight,
  Edit,
  Trash2,
  Edit3,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import TestRunModal from '../components/TestRunModal';
import AddTestCasesModal from '../components/AddTestCasesModal';
import RunReportModal from '../components/RunReportModal';
import TestCaseResultModal from '../components/TestCaseResultModal';
import testRunsData from '../data/testRuns.json';
import testCasesData from '../data/testCases.json';
import projectsData from '../data/projects.json';
import usersData from '../data/users.json';
import './TestRunsPage.css';

const TEST_CASE_STATUSES = ['not_executed', 'passed', 'failed', 'blocked'];

const TestRunsPage = () => {
  const { t, i18n } = useTranslation();
  const { user: currentUser } = useAuth();
  const [testRuns, setTestRuns] = useState([]);
  const [expandedRun, setExpandedRun] = useState(null);
  const [editingRun, setEditingRun] = useState(null);
  const [addCasesRun, setAddCasesRun] = useState(null);
  const [reportRun, setReportRun] = useState(null);
  const [resultEdit, setResultEdit] = useState(null); // { runId, index }

  useEffect(() => {
    setTestRuns(testRunsData.testRuns);
  }, []);

  const getProject = (projectId) => {
    return projectsData.projects.find((p) => p.id === projectId);
  };

  const getTestCase = (testCaseId) => {
    return testCasesData.testCases.find((tc) => tc.id === testCaseId);
  };

  const testCasesMap = React.useMemo(() => {
    const map = {};
    (testCasesData.testCases || []).forEach((tc) => { map[tc.id] = tc; });
    return map;
  }, []);

  const usersMap = React.useMemo(() => {
    const map = {};
    (usersData.users || []).forEach((u) => { map[u.id] = u; });
    return map;
  }, []);

  const getUserNames = (userIds) => {
    return (userIds || []).map((id) => usersMap[id]?.fullName).filter(Boolean).join(', ') || '—';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      planned: { label: t('testRuns.planned'), class: 'badge-new', icon: Clock },
      in_progress: { label: t('testRuns.inProgress'), class: 'badge-in-progress', icon: PlayCircle },
      completed: { label: t('testRuns.completed'), class: 'badge-ready', icon: CheckCircle },
    };
    const statusInfo = statusMap[status] || statusMap.planned;
    const Icon = statusInfo.icon;
    return (
      <span className={`badge ${statusInfo.class}`}>
        <Icon size={14} />
        {statusInfo.label}
      </span>
    );
  };

  const calculateProgress = (testCases) => {
    const list = testCases || [];
    const total = list.length;
    const executed = list.filter((tc) => tc.status !== 'not_executed').length;
    const passed = list.filter((tc) => tc.status === 'passed').length;
    const failed = list.filter((tc) => tc.status === 'failed').length;
    return {
      total,
      executed,
      passed,
      failed,
      percentage: total > 0 ? Math.round((executed / total) * 100) : 0,
      passRate: executed > 0 ? Math.round((passed / executed) * 100) : 0,
    };
  };

  const toggleRunExpand = (runId) => {
    setExpandedRun(expandedRun === runId ? null : runId);
  };

  const handleSaveRun = (runData) => {
    if (runData.id && testRuns.some((r) => r.id === runData.id)) {
      setTestRuns((prev) => prev.map((r) => (r.id === runData.id ? { ...r, ...runData } : r)));
    } else {
      setTestRuns((prev) => [...prev, runData]);
    }
    setEditingRun(null);
  };

  const handleAddTestCases = (runId, idsToAdd) => {
    const newEntries = idsToAdd.map((testCaseId) => ({
      testCaseId,
      status: 'not_executed',
      executedBy: null,
      executedAt: null,
      actualResult: '',
      comment: '',
    }));
    setTestRuns((prev) =>
      prev.map((r) =>
        r.id === runId ? { ...r, testCases: [...(r.testCases || []), ...newEntries] } : r
      )
    );
    setAddCasesRun(null);
  };

  const handleTestCaseStatusChange = (runId, index, newStatus) => {
    const isExecuted = ['passed', 'failed', 'blocked'].includes(newStatus);
    setTestRuns((prev) =>
      prev.map((r) => {
        if (r.id !== runId) return r;
        const testCases = [...(r.testCases || [])];
        const entry = { ...testCases[index] };
        entry.status = newStatus;
        if (isExecuted && currentUser) {
          entry.executedBy = currentUser.id;
          entry.executedAt = new Date().toISOString();
        } else if (newStatus === 'not_executed') {
          entry.executedBy = null;
          entry.executedAt = null;
        }
        testCases[index] = entry;
        return { ...r, testCases };
      })
    );
  };

  const handleTestCaseResultSave = (runId, index, updatedEntry) => {
    setTestRuns((prev) =>
      prev.map((r) => {
        if (r.id !== runId) return r;
        const testCases = [...(r.testCases || [])];
        testCases[index] = updatedEntry;
        return { ...r, testCases };
      })
    );
    setResultEdit(null);
  };

  const handleRemoveFromRun = (runId, index) => {
    setTestRuns((prev) =>
      prev.map((r) => {
        if (r.id !== runId) return r;
        const testCases = (r.testCases || []).filter((_, i) => i !== index);
        return { ...r, testCases };
      })
    );
  };

  return (
    <div className="page-container">
      <Navbar />

      <div className="page-content">
        <div className="page-header">
          <div className="header-content">
            <h1>{t('testRuns.title')}</h1>
            <p className="header-subtitle">
              {t('testRuns.title')} — группировка тест-кейсов, назначение ответственных и отслеживание статусов
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => setEditingRun({})}>
            <Plus size={20} />
            {t('testRuns.createRun')}
          </button>
        </div>

        <div className="test-runs-container">
          {testRuns.map((run) => {
            const project = getProject(run.projectId);
            const progress = calculateProgress(run.testCases);
            const isExpanded = expandedRun === run.id;

            return (
              <div key={run.id} className={`run-card ${isExpanded ? 'expanded' : ''}`}>
                <div className="run-header" onClick={() => toggleRunExpand(run.id)}>
                  <div className="run-main-info">
                    <div className="run-title-row">
                      <h3 className="run-name">{run.name}</h3>
                      {getStatusBadge(run.status)}
                      <button
                        type="button"
                        className="btn btn-icon run-edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingRun(run);
                        }}
                        title={t('common.edit')}
                      >
                        <Edit size={18} />
                      </button>
                    </div>
                    <p className="run-description">{run.description}</p>
                    <div className="run-meta">
                      <div className="meta-item">
                        <FileText size={16} />
                        <span>{project?.name}</span>
                      </div>
                      <div className="meta-item">
                        <User size={16} />
                        <span>{getUserNames(run.assignedTo)}</span>
                      </div>
                      <div className="meta-item">
                        <Calendar size={16} />
                        <span>{t('testRuns.createdAt')}: {formatDate(run.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="run-stats">
                    <div className="stat-card">
                      <div className="stat-value">{progress.total}</div>
                      <div className="stat-label">{t('testRuns.tests')}</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value">{progress.executed}</div>
                      <div className="stat-label">{t('testRuns.executed')}</div>
                    </div>
                    <div className="stat-card stat-success">
                      <div className="stat-value">{progress.passed}</div>
                      <div className="stat-label">{t('testRuns.success')}</div>
                    </div>
                    <div className="stat-card stat-error">
                      <div className="stat-value">{progress.failed}</div>
                      <div className="stat-label">{t('testRuns.errors')}</div>
                    </div>
                  </div>

                  <button className="expand-button" aria-label="Expand">
                    <ChevronRight
                      size={24}
                      style={{
                        transform: isExpanded ? 'rotate(90deg)' : 'rotate(0)',
                        transition: 'transform 0.3s ease',
                      }}
                    />
                  </button>
                </div>

                {isExpanded && (
                  <div className="run-details" onClick={(e) => e.stopPropagation()}>
                    <div className="progress-section">
                      <div className="progress-bar-container">
                        <div className="progress-bar">
                          <div
                            className="progress-fill progress-passed"
                            style={{
                              width: `${progress.total ? (progress.passed / progress.total) * 100 : 0}%`,
                            }}
                          />
                          <div
                            className="progress-fill progress-failed"
                            style={{
                              width: `${progress.total ? (progress.failed / progress.total) * 100 : 0}%`,
                              left: `${progress.total ? (progress.passed / progress.total) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <div className="progress-labels">
                          <span>Прогресс: {progress.percentage}%</span>
                          <span>Успешность: {progress.passRate}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="test-cases-table">
                      <h4>{t('testRuns.testCases')}</h4>
                      {(run.testCases || []).length === 0 ? (
                        <p className="run-empty-message">{t('testRuns.noTestCasesInRun')}</p>
                      ) : (
                        <table>
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>{t('repository.testCaseName')}</th>
                              <th>{t('testRuns.changeStatus')}</th>
                              <th>{t('testRuns.executor')}</th>
                              <th>{t('testRuns.executedAt')}</th>
                              <th>{t('testRuns.result')}</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {(run.testCases || []).map((tc, index) => {
                              const testCase = getTestCase(tc.testCaseId);
                              const executor = tc.executedBy ? usersMap[tc.executedBy] : null;
                              return (
                                <tr key={`${tc.testCaseId}-${index}`}>
                                  <td>
                                    <span className="testcase-id font-mono">{tc.testCaseId}</span>
                                  </td>
                                  <td>
                                    <div className="testcase-title-cell">
                                      {testCase?.title || tc.testCaseId}
                                    </div>
                                  </td>
                                  <td>
                                    <select
                                      className="run-status-select"
                                      value={tc.status || 'not_executed'}
                                      onChange={(e) =>
                                        handleTestCaseStatusChange(run.id, index, e.target.value)
                                      }
                                    >
                                      {TEST_CASE_STATUSES.map((s) => (
                                        <option key={s} value={s}>
                                          {t(`testRuns.${s === 'not_executed' ? 'notExecuted' : s}`)}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td>
                                    <div className="executor-cell">
                                      {executor ? (
                                        <>
                                          <User size={14} />
                                          {executor.fullName}
                                        </>
                                      ) : '—'}
                                    </div>
                                  </td>
                                  <td>
                                    <div className="date-cell text-sm">
                                      {formatDate(tc.executedAt)}
                                    </div>
                                  </td>
                                  <td>
                                    <div className="result-cell">
                                      <span className="result-cell-text">{tc.actualResult || '—'}</span>
                                      <button
                                        type="button"
                                        className="btn btn-icon result-edit-btn"
                                        onClick={() =>
                                          setResultEdit({ runId: run.id, index })
                                        }
                                        title={t('testRuns.actualResult')}
                                      >
                                        <Edit3 size={14} />
                                      </button>
                                    </div>
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      className="btn btn-icon run-remove-tc"
                                      onClick={() => handleRemoveFromRun(run.id, index)}
                                      title={t('testRuns.removeFromRun')}
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>

                    <div className="run-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setAddCasesRun(run)}
                      >
                        <Plus size={18} />
                        {t('testRuns.addTestCases')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setReportRun(run)}
                      >
                        <FileText size={18} />
                        {t('testRuns.generateReport')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {editingRun !== null && (
        <TestRunModal
          run={editingRun.id ? editingRun : null}
          projects={projectsData.projects}
          users={usersData.users}
          onSave={handleSaveRun}
          onClose={() => setEditingRun(null)}
        />
      )}

      {addCasesRun && (
        <AddTestCasesModal
          run={addCasesRun}
          allTestCases={testCasesData.testCases}
          folders={testCasesData.folders || []}
          onAdd={(ids) => handleAddTestCases(addCasesRun.id, ids)}
          onClose={() => setAddCasesRun(null)}
        />
      )}

      {reportRun && (
        <RunReportModal
          run={reportRun}
          project={getProject(reportRun.projectId)}
          testCasesMap={testCasesMap}
          usersMap={usersMap}
          onClose={() => setReportRun(null)}
        />
      )}

      {resultEdit && (() => {
        const run = testRuns.find((r) => r.id === resultEdit.runId);
        const entry = run?.testCases?.[resultEdit.index];
        if (!entry) return null;
        return (
          <TestCaseResultModal
            testCaseEntry={entry}
            testCaseTitle={getTestCase(entry.testCaseId)?.title}
            onSave={(updated) =>
              handleTestCaseResultSave(resultEdit.runId, resultEdit.index, updated)
            }
            onClose={() => setResultEdit(null)}
          />
        );
      })()}
    </div>
  );
};

export default TestRunsPage;
