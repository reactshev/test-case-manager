import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Search, 
  ChevronRight, 
  ChevronDown,
  Folder,
  FolderOpen,
  FileText,
  Edit,
  Trash2,
  Calendar,
  User,
  Filter,
  X
} from 'lucide-react';
import Navbar from '../components/Navbar';
import TestCaseModal from '../components/TestCaseModal';
import testCasesData from '../data/testCases.json';
import projectsData from '../data/projects.json';
import usersData from '../data/users.json';
import './RepositoryPage.css';

const RepositoryPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('project') || '1';
  
  const [testCases, setTestCases] = useState([]);
  const [folders, setFolders] = useState([]);
  const [expandedFolders, setExpandedFolders] = useState(new Set(['folder1']));
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [authorFilter, setAuthorFilter] = useState('all');
  const [sortField, setSortField] = useState('createdAt');
  const [showModal, setShowModal] = useState(false);
  const [selectedTestCase, setSelectedTestCase] = useState(null);
  
  const project = projectsData.projects.find(p => p.id === projectId);

  useEffect(() => {
    const projectTestCases = testCasesData.testCases.filter(tc => tc.projectId === projectId);
    const projectFolders = testCasesData.folders.filter(f => f.projectId === projectId);
    setTestCases(projectTestCases);
    setFolders(projectFolders);
  }, [projectId]);

  const toggleFolder = (folderId) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const buildFolderTree = (parentId = null) => {
    return folders
      .filter(f => f.parentId === parentId)
      .map(folder => ({
        ...folder,
        children: buildFolderTree(folder.id)
      }));
  };

  const renderFolderTree = (folderTree, level = 0) => {
    return folderTree.map(folder => {
      const isExpanded = expandedFolders.has(folder.id);
      const isSelected = selectedFolder === folder.id;
      const hasChildren = folder.children && folder.children.length > 0;
      const testCasesCount = testCases.filter(tc => tc.folderId === folder.id).length;

      return (
        <div key={folder.id} className="folder-item">
          <div 
            className={`folder-header ${isSelected ? 'selected' : ''}`}
            style={{ paddingLeft: `${level * 1.5 + 1}rem` }}
            onClick={() => setSelectedFolder(folder.id)}
          >
            <button 
              className="folder-toggle"
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder(folder.id);
              }}
            >
              {hasChildren ? (
                isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />
              ) : <span className="folder-spacer"></span>}
            </button>
            
            {isExpanded ? (
              <FolderOpen size={18} className="folder-icon" />
            ) : (
              <Folder size={18} className="folder-icon" />
            )}
            
            <span className="folder-name">{folder.name}</span>
            <span className="test-count">{testCasesCount}</span>
            <button
              className="btn-icon folder-add-btn"
              title={t('repository.createFolder')}
              onClick={(e) => {
                e.stopPropagation();
                handleCreateFolder(folder.id);
              }}
            >
              <Plus size={14} />
            </button>
          </div>
          
          {isExpanded && hasChildren && (
            <div className="folder-children">
              {renderFolderTree(folder.children, level + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  const handleCreateFolder = (parentId = null) => {
    const name = window.prompt(
      t('repository.renameFolderPrompt'),
      t('repository.newFolder')
    );

    if (!name || !name.trim()) {
      return;
    }

    const trimmedName = name.trim();

    const baseId = 'folder';
    const existingIds = folders
      .filter((folder) => folder.id && folder.id.startsWith(baseId))
      .map((folder) => Number(folder.id.replace(baseId, '')) || 0);

    const nextNumericId =
      existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;

    const newId = `${baseId}${nextNumericId}`;

    const newFolder = {
      id: newId,
      projectId,
      name: trimmedName,
      parentId,
    };

    setFolders((prev) => [...prev, newFolder]);

    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (parentId) {
        next.add(parentId);
      }
      next.add(newId);
      return next;
    });

    setSelectedFolder(newId);
  };

  const filteredTestCases = testCases.filter(tc => {
    const matchesFolder = !selectedFolder || tc.folderId === selectedFolder;

    const matchesName =
      !searchQuery ||
      tc.title.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || tc.status === statusFilter;

    const matchesCategory =
      categoryFilter === 'all' || tc.folderId === categoryFilter;

    const matchesAuthor =
      authorFilter === 'all' || tc.createdBy === authorFilter;
    
    return (
      matchesFolder &&
      matchesName &&
      matchesStatus &&
      matchesCategory &&
      matchesAuthor
    );
  });

  const sortedTestCases = [...filteredTestCases].sort((a, b) => {
    if (sortField === 'name') {
      return a.title.localeCompare(b.title, 'ru');
    }

    if (sortField === 'createdAt') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    if (sortField === 'status') {
      const order = { new: 1, in_progress: 2, ready: 3 };
      return (order[a.status] || 99) - (order[b.status] || 99);
    }

    return 0;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'new': { label: t('repository.new'), class: 'badge-new' },
      'in_progress': { label: t('repository.inProgress'), class: 'badge-in-progress' },
      'ready': { label: t('repository.ready'), class: 'badge-ready' }
    };
    
    const statusInfo = statusMap[status] || statusMap.new;
    return <span className={`badge ${statusInfo.class}`}>{statusInfo.label}</span>;
  };

  const handleCreateTestCase = () => {
    setSelectedTestCase(null);
    setShowModal(true);
  };

  const handleEditTestCase = (testCase, e) => {
    e.stopPropagation();
    setSelectedTestCase(testCase);
    setShowModal(true);
  };

  const handleDeleteTestCase = (testCase, e) => {
    e.stopPropagation();

    const confirmed = window.confirm(t('common.delete') + '?');
    if (!confirmed) {
      return;
    }

    setTestCases(prev => prev.filter(tc => tc.id !== testCase.id));
  };

  const handleSaveTestCase = (testCaseData) => {
    if (selectedTestCase) {
      // Редактирование существующего
      setTestCases(prev => prev.map(tc => 
        tc.id === selectedTestCase.id ? { ...tc, ...testCaseData } : tc
      ));
    } else {
      // Создание нового
      const newTestCase = {
        ...testCaseData,
        id: `TC${String(testCases.length + 1).padStart(3, '0')}`,
        projectId: projectId,
        folderId: selectedFolder || folders[0]?.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: '1',
        history: [{
          date: new Date().toISOString(),
          user: 'Текущий пользователь',
          action: 'Создан тест-кейс'
        }]
      };
      setTestCases(prev => [...prev, newTestCase]);
    }
    setShowModal(false);
  };

  const folderTree = buildFolderTree();

  return (
    <div className="page-container">
      <Navbar />
      
      <div className="page-content repository-page">
        <div className="page-header">
          <div className="header-content">
            <h1>{t('repository.title')}</h1>
            <p className="header-subtitle">
              {project?.name || 'Проект'}
            </p>
          </div>
        </div>

        <div className="repository-layout">
          {/* Левая панель с деревом папок */}
          <div className="folders-panel">
            <div className="panel-header">
              <h3>{t('repository.categories')}</h3>
            </div>
            
            <div className="folder-tree">
              <div 
                className={`folder-header ${!selectedFolder ? 'selected' : ''}`}
                onClick={() => setSelectedFolder(null)}
              >
                <FolderOpen size={18} className="folder-icon" />
                <span className="folder-name">Все тест-кейсы</span>
                <span className="test-count">{testCases.length}</span>
              </div>
              {renderFolderTree(folderTree)}
            </div>
          </div>

          {/* Правая панель со списком тест-кейсов */}
          <div className="testcases-panel">
            <div className="toolbar">
              <div className="search-box">
                <Search size={20} className="search-icon" />
                <input
                  type="text"
                  placeholder={t('repository.search')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
                {searchQuery && (
                  <button 
                    className="clear-search"
                    onClick={() => setSearchQuery('')}
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              <div className="toolbar-actions">
                <div className="filter-group">
                  <Filter size={18} />
                  <select 
                    value={statusFilter} 
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="filter-select"
                  >
                    <option value="all">Все статусы</option>
                    <option value="new">{t('repository.new')}</option>
                    <option value="in_progress">{t('repository.inProgress')}</option>
                    <option value="ready">{t('repository.ready')}</option>
                  </select>
                </div>

                <div className="filter-group">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="filter-select"
                  >
                    <option value="all">Все категории</option>
                    {folders.map(folder => (
                      <option key={folder.id} value={folder.id}>
                        {folder.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <select
                    value={authorFilter}
                    onChange={(e) => setAuthorFilter(e.target.value)}
                    className="filter-select"
                  >
                    <option value="all">Все авторы</option>
                    {usersData.users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <select
                    value={sortField}
                    onChange={(e) => setSortField(e.target.value)}
                    className="filter-select"
                  >
                    <option value="name">Сортировка: по названию</option>
                    <option value="createdAt">Сортировка: по дате</option>
                    <option value="status">Сортировка: по статусу</option>
                  </select>
                </div>

                <button 
                  className="btn btn-primary"
                  onClick={handleCreateTestCase}
                >
                  {t('repository.createTestCase')}
                </button>
              </div>
            </div>

            <div className="testcases-table-container">
              <table>
                <thead>
                  <tr>
                    <th>{t('repository.testCaseId')}</th>
                    <th>{t('repository.testCaseName')}</th>
                    <th>{t('repository.created')}</th>
                    <th>{t('repository.modified')}</th>
                    <th>{t('repository.status')}</th>
                    <th>{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTestCases.map(testCase => (
                    <tr 
                      key={testCase.id}
                      className="testcase-row"
                      onClick={(e) => handleEditTestCase(testCase, e)}
                    >
                      <td>
                        <span className="testcase-id font-mono">{testCase.id}</span>
                      </td>
                      <td>
                        <div className="testcase-title">
                          <FileText size={16} className="testcase-icon" />
                          {testCase.title}
                        </div>
                      </td>
                      <td>
                        <div className="date-cell text-sm">
                          <Calendar size={14} />
                          {formatDate(testCase.createdAt)}
                        </div>
                      </td>
                      <td>
                        <div className="date-cell text-sm">
                          <Calendar size={14} />
                          {formatDate(testCase.updatedAt)}
                        </div>
                      </td>
                      <td>
                        {getStatusBadge(testCase.status)}
                      </td>
                      <td>
                        <div className="action-buttons" onClick={(e) => e.stopPropagation()}>
                          <button 
                            className="btn-icon"
                            onClick={(e) => handleEditTestCase(testCase, e)}
                            title={t('common.edit')}
                          >
                            <Edit size={18} />
                          </button>
                          <button 
                            className="btn-icon"
                            onClick={(e) => handleDeleteTestCase(testCase, e)}
                            title={t('common.delete')}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredTestCases.length === 0 && (
                <div className="empty-state">
                  <FileText size={48} className="empty-icon" />
                  <p>{t('repository.noTestCases')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <TestCaseModal
          testCase={selectedTestCase}
          onSave={handleSaveTestCase}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default RepositoryPage;
