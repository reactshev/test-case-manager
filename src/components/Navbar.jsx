import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { 
  FolderKanban, 
  Database, 
  PlayCircle, 
  LogOut, 
  User,
  Lock,
  Globe
} from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'ru' ? 'en' : 'ru';
    i18n.changeLanguage(newLang);
  };

  const navItems = [
    { path: '/projects', label: t('nav.projects'), icon: FolderKanban },
    { path: '/repository', label: t('nav.repository'), icon: Database },
    { path: '/test-runs', label: t('nav.testRuns'), icon: PlayCircle }
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <div className="brand-icon">
            <Lock size={24} />
          </div>
          <span className="brand-text">TestManager</span>
        </div>

        <div className="navbar-menu">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="navbar-actions">
          <button 
            className="btn-icon language-toggle" 
            onClick={toggleLanguage}
            title={i18n.language === 'ru' ? 'Switch to English' : 'Переключить на русский'}
          >
            <Globe size={20} />
            <span className="language-label">{i18n.language.toUpperCase()}</span>
          </button>

          <div className="user-menu">
            <div className="user-info">
              <div className="user-avatar">
                <User size={20} />
              </div>
              <div className="user-details">
                <span className="user-name">{user?.fullName}</span>
                <span className="user-role">{user?.role}</span>
              </div>
            </div>
            <button 
              className="btn-icon logout-btn" 
              onClick={handleLogout}
              title={t('auth.logout')}
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
