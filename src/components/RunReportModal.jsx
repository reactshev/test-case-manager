import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Copy, Printer } from 'lucide-react';
import './TestCaseModal.css';

const RunReportModal = ({ run, project, testCasesMap, usersMap, onClose }) => {
  const { t } = useTranslation();

  const stats = useMemo(() => {
    if (!run?.testCases?.length) {
      return { total: 0, passed: 0, failed: 0, blocked: 0, notExecuted: 0, executed: 0, percentage: 0, passRate: 0 };
    }
    const total = run.testCases.length;
    const passed = run.testCases.filter((tc) => tc.status === 'passed').length;
    const failed = run.testCases.filter((tc) => tc.status === 'failed').length;
    const blocked = run.testCases.filter((tc) => tc.status === 'blocked').length;
    const notExecuted = run.testCases.filter((tc) => tc.status === 'not_executed').length;
    const executed = total - notExecuted;
    const percentage = total > 0 ? Math.round((executed / total) * 100) : 0;
    const passRate = executed > 0 ? Math.round((passed / executed) * 100) : 0;
    return { total, passed, failed, blocked, notExecuted, executed, percentage, passRate };
  }, [run]);

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusLabel = (status) => {
    const map = { passed: t('testRuns.passed'), failed: t('testRuns.failed'), blocked: t('testRuns.blocked'), not_executed: t('testRuns.notExecuted') };
    return map[status] || status;
  };

  const reportText = useMemo(() => {
    const lines = [
      `=== ${t('testRuns.reportTitle')} ===`,
      '',
      run?.name || '',
      run?.description || '',
      '',
      `${t('testRuns.project')}: ${project?.name || '—'}`,
      `${t('testRuns.createdAt')}: ${formatDate(run?.createdAt)}`,
      `${t('testRuns.startedAt')}: ${formatDate(run?.startedAt)}`,
      `${t('testRuns.completedAt')}: ${formatDate(run?.completedAt)}`,
      '',
      '--- Статистика ---',
      `${t('testRuns.total')}: ${stats.total}`,
      `${t('testRuns.executed')}: ${stats.executed}`,
      `${t('testRuns.passed')}: ${stats.passed}`,
      `${t('testRuns.failed')}: ${stats.failed}`,
      `${t('testRuns.blocked')}: ${stats.blocked}`,
      `${t('testRuns.notExecuted')}: ${stats.notExecuted}`,
      `Прогресс: ${stats.percentage}%`,
      `Успешность: ${stats.passRate}%`,
      '',
      '--- Тест-кейсы ---',
    ];
    (run?.testCases || []).forEach((tc) => {
      const tcData = testCasesMap?.[tc.testCaseId];
      const executor = tc.executedBy ? usersMap?.[tc.executedBy]?.fullName : '—';
      lines.push(`${tc.testCaseId} | ${tcData?.title || tc.testCaseId} | ${getStatusLabel(tc.status)} | ${executor} | ${formatDate(tc.executedAt)}`);
      if (tc.actualResult) lines.push(`  Результат: ${tc.actualResult}`);
      if (tc.comment) lines.push(`  Комментарий: ${tc.comment}`);
    });
    return lines.join('\n');
  }, [run, project, stats, testCasesMap, usersMap, t]);

  const handleCopy = () => {
    navigator.clipboard.writeText(reportText);
  };

  const handlePrint = () => {
    const win = window.open('', '_blank');
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head><title>${t('testRuns.reportTitle')} - ${run?.name}</title></head>
        <body style="font-family: sans-serif; padding: 2rem; max-width: 800px;">
          <h1>${t('testRuns.reportTitle')}</h1>
          <h2>${run?.name}</h2>
          <p>${run?.description || ''}</p>
          <p><strong>${t('testRuns.project')}:</strong> ${project?.name || '—'}</p>
          <p><strong>${t('testRuns.createdAt')}:</strong> ${formatDate(run?.createdAt)}</p>
          <p><strong>${t('testRuns.total')}:</strong> ${stats.total} | ${t('testRuns.executed')}: ${stats.executed} | ${t('testRuns.passed')}: ${stats.passed} | ${t('testRuns.failed')}: ${stats.failed} | ${t('testRuns.blocked')}: ${stats.blocked}</p>
          <p>Прогресс: ${stats.percentage}% | Успешность: ${stats.passRate}%</p>
          <table border="1" cellpadding="8" style="width:100%; border-collapse: collapse;">
            <thead>
              <tr>
                <th>ID</th>
                <th>${t('repository.testCaseName')}</th>
                <th>${t('testRuns.status')}</th>
                <th>${t('testRuns.executor')}</th>
                <th>${t('testRuns.executedAt')}</th>
                <th>${t('testRuns.actualResult')}</th>
              </tr>
            </thead>
            <tbody>
              ${(run?.testCases || []).map(
                (tc) => {
                  const tcData = testCasesMap?.[tc.testCaseId];
                  const executor = tc.executedBy ? (usersMap?.[tc.executedBy]?.fullName || '—') : '—';
                  return `<tr>
                    <td>${tc.testCaseId}</td>
                    <td>${tcData?.title || '—'}</td>
                    <td>${getStatusLabel(tc.status)}</td>
                    <td>${executor}</td>
                    <td>${formatDate(tc.executedAt)}</td>
                    <td>${(tc.actualResult || '—').replace(/</g, '&lt;')}</td>
                  </tr>`;
                }
              ).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
    win.close();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal testcase-modal" style={{ maxWidth: '720px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t('testRuns.reportTitle')}</h2>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-body">
          <div className="run-report-summary" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>{run?.name}</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>{run?.description}</p>
            <p><strong>{t('testRuns.project')}:</strong> {project?.name}</p>
            <p><strong>{t('testRuns.createdAt')}:</strong> {formatDate(run?.createdAt)}</p>
          </div>

          <div className="run-report-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div className="stat-card" style={{ padding: '0.75rem', textAlign: 'center', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">{t('testRuns.total')}</div>
            </div>
            <div className="stat-card" style={{ padding: '0.75rem', textAlign: 'center', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
              <div className="stat-value">{stats.executed}</div>
              <div className="stat-label">{t('testRuns.executed')}</div>
            </div>
            <div className="stat-card stat-success" style={{ padding: '0.75rem', textAlign: 'center', borderRadius: 'var(--radius-md)' }}>
              <div className="stat-value">{stats.passed}</div>
              <div className="stat-label">{t('testRuns.passed')}</div>
            </div>
            <div className="stat-card stat-error" style={{ padding: '0.75rem', textAlign: 'center', borderRadius: 'var(--radius-md)' }}>
              <div className="stat-value">{stats.failed}</div>
              <div className="stat-label">{t('testRuns.failed')}</div>
            </div>
            <div className="stat-card" style={{ padding: '0.75rem', textAlign: 'center', background: 'rgba(245, 158, 11, 0.15)', borderRadius: 'var(--radius-md)' }}>
              <div className="stat-value">{stats.blocked}</div>
              <div className="stat-label">{t('testRuns.blocked')}</div>
            </div>
          </div>

          <div className="run-report-table" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>ID</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>{t('repository.testCaseName')}</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>{t('testRuns.status')}</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>{t('testRuns.executor')}</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>{t('testRuns.executedAt')}</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>{t('testRuns.actualResult')}</th>
                </tr>
              </thead>
              <tbody>
                {(run?.testCases || []).map((tc, idx) => {
                  const tcData = testCasesMap?.[tc.testCaseId];
                  const executor = tc.executedBy ? usersMap?.[tc.executedBy] : null;
                  return (
                    <tr key={idx}>
                      <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-border-light)' }} className="font-mono">{tc.testCaseId}</td>
                      <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-border-light)' }}>{tcData?.title || '—'}</td>
                      <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-border-light)' }}>{getStatusLabel(tc.status)}</td>
                      <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-border-light)' }}>{executor?.fullName || '—'}</td>
                      <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-border-light)' }}>{formatDate(tc.executedAt)}</td>
                      <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-border-light)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tc.actualResult || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="modal-footer" style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={handleCopy}>
              <Copy size={18} />
              {t('testRuns.reportCopy')}
            </button>
            <button type="button" className="btn btn-primary" onClick={handlePrint}>
              <Printer size={18} />
              {t('testRuns.reportPrint')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('common.close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RunReportModal;
