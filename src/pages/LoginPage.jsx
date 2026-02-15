import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react';
import './LoginPage.css';

const LoginPage = () => {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const result = login(formData.email, formData.password, formData.rememberMe);
      
      if (result.success) {
        navigate('/projects');
      } else {
        setError(t(`auth.${result.error}`));
      }
      setLoading(false);
    }, 500);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="login-page">
      <div className="login-bg-pattern"></div>
      
      <div className="login-container">
        <div className="login-header">
          <div className="logo-container">
            <div className="logo-icon">
              <Lock size={32} />
            </div>
            <h1 className="logo-text">TestManager</h1>
          </div>
          <p className="login-subtitle">Система управления тестированием</p>
        </div>

        <div className="login-card">
          <h2 className="login-title">{t('auth.title')}</h2>
          
          {error && (
            <div className="error-message">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                {t('auth.email')}
              </label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={20} />
                <input
                  type="text"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@testmanager.com"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                {t('auth.password')}
              </label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                />
                <span>{t('auth.rememberMe')}</span>
              </label>
              <a href="#" className="forgot-password">
                {t('auth.forgotPassword')}
              </a>
            </div>

            <button type="submit" className="btn btn-primary btn-login" disabled={loading}>
              {loading ? (
                <span className="loading-spinner"></span>
              ) : (
                t('auth.login')
              )}
            </button>
          </form>

          <div className="login-footer">
            <p className="text-muted">
              {t('auth.noAccount')}{' '}
              <a href="#" className="register-link">{t('auth.register')}</a>
            </p>
          </div>

          <div className="demo-credentials">
            <p className="text-xs text-muted">Демо доступ:</p>
            <p className="text-xs font-mono">admin / admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
