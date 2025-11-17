import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../functions/auth";
import api from "../functions/api";

function Profile() {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Состояния для отображения паролей
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    birth_date: '',
    gender: '',
    contacts: [''],
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setProfileData(prev => ({
        ...prev,
        username: user.username || '',
        email: user.email || '',
        birth_date: user.birth_date || '',
        gender: user.gender || '',
        contacts: user.contacts && user.contacts.length > 0 ? [...user.contacts, ''] : ['']
      }));
    }
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContactChange = (index, value) => {
    setProfileData(prev => {
      const newContacts = [...prev.contacts];
      newContacts[index] = value;
      
      if (index === newContacts.length - 1 && value.trim() !== '') {
        newContacts.push('');
      }
      
      for (let i = newContacts.length - 2; i >= 0; i--) {
        if (newContacts[i].trim() === '' && newContacts[i + 1].trim() === '') {
          newContacts.pop();
        } else {
          break;
        }
      }
      
      return {
        ...prev,
        contacts: newContacts
      };
    });
  };

  const removeContact = (index) => {
    setProfileData(prev => {
      const newContacts = prev.contacts.filter((_, i) => i !== index);
      if (newContacts.length === 0) {
        newContacts.push('');
      }
      return {
        ...prev,
        contacts: newContacts
      };
    });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const filteredContacts = profileData.contacts.filter(contact => contact.trim() !== '');
      
      const response = await api.put('/api/profile', {
        username: profileData.username,
        email: profileData.email,
        birth_date: profileData.birth_date,
        gender: profileData.gender,
        contacts: filteredContacts
      });

      const updatedUser = { 
        ...user, 
        ...response.data.user 
      };
      const auth = JSON.parse(localStorage.getItem('auth'));
      auth.user = updatedUser;
      localStorage.setItem('auth', JSON.stringify(auth));

      setMessage({ type: 'success', text: 'Профиль успешно обновлен!' });
    } catch (error) {
      console.error('Ошибка обновления профиля:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Ошибка при обновлении профиля' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    if (profileData.newPassword !== profileData.confirmPassword) {
      setMessage({ type: 'error', text: 'Новые пароли не совпадают' });
      setLoading(false);
      return;
    }

    if (profileData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Пароль должен содержать минимум 6 символов' });
      setLoading(false);
      return;
    }

    try {
      await api.put('/api/profile/password', {
        currentPassword: profileData.currentPassword,
        newPassword: profileData.newPassword
      });

      setMessage({ type: 'success', text: 'Пароль успешно изменен!' });
      setProfileData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } catch (error) {
      console.error('Ошибка смены пароля:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Ошибка при смене пароля' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Компонент иконки глаза
  const EyeIcon = ({ show, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '1.25rem',
        color: '#6b7280',
        padding: '0.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {show ? (
        <span style={{ opacity: 0.7 }}>👁️</span>
      ) : (
        <span style={{ 
          position: 'relative',
          display: 'inline-block'
        }}>
          <span style={{ opacity: 0.7 }}>👁️</span>
          <span style={{
            position: 'absolute',
            top: '45%',
            left: '0',
            right: '0',
            height: '2px',
            backgroundColor: '#ef4444',
            transform: 'rotate(-45deg)',
            transformOrigin: 'center'
          }}></span>
        </span>
      )}
    </button>
  );

  // Компонент поля пароля с иконкой
  const PasswordField = ({ label, name, value, showPassword, setShowPassword, autoComplete }) => (
    <div style={{ marginBottom: '1.5rem' }}>
      <label style={{
        display: 'block',
        marginBottom: '0.5rem',
        fontWeight: '600',
        color: '#374151'
      }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <input
          type={showPassword ? "text" : "password"}
          name={name}
          value={value}
          onChange={handleProfileChange}
          autoComplete={autoComplete}
          style={{
            width: '100%',
            padding: '0.75rem',
            paddingRight: '3rem',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '1rem',
            transition: 'border-color 0.2s'
          }}
          onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
          onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
        />
        <div style={{
          position: 'absolute',
          right: '0.75rem',
          top: '50%',
          transform: 'translateY(-50%)'
        }}>
          <EyeIcon 
            show={showPassword} 
            onClick={() => setShowPassword(!showPassword)} 
          />
        </div>
      </div>
    </div>
  );

  if (!user) {
    return (
      <div style={{ 
        maxWidth: '28rem', 
        margin: '2rem auto',
        textAlign: 'center',
        padding: '2rem'
      }}>
        <h2>Необходимо авторизоваться</h2>
        <p>Для просмотра профиля войдите в систему</p>
      </div>
    );
  }

  return (
    <div style={{ 
      maxWidth: '600px', 
      margin: '2rem auto',
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden'
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
        color: 'white',
        padding: '2rem',
        textAlign: 'center'
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2rem',
          fontWeight: 'bold',
          margin: '0 auto 1rem'
        }}>
          {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
        </div>
        <h1 style={{ 
          fontSize: '1.5rem', 
          fontWeight: 'bold',
          marginBottom: '0.5rem'
        }}>
          {user.username}
        </h1>
        <p style={{ opacity: 0.9 }}>{user.email}</p>
      </div>

      <div style={{
        display: 'flex',
        borderBottom: '1px solid #e5e7eb'
      }}>
        <button
          onClick={() => setActiveTab('profile')}
          style={{
            flex: 1,
            padding: '1rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'profile' ? '600' : '400',
            color: activeTab === 'profile' ? '#8b5cf6' : '#6b7280',
            borderBottom: activeTab === 'profile' ? '2px solid #8b5cf6' : 'none',
            transition: 'all 0.2s'
          }}
        >
          📝 Редактировать профиль
        </button>
        <button
          onClick={() => setActiveTab('password')}
          style={{
            flex: 1,
            padding: '1rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontWeight: activeTab === 'password' ? '600' : '400',
            color: activeTab === 'password' ? '#8b5cf6' : '#6b7280',
            borderBottom: activeTab === 'password' ? '2px solid #8b5cf6' : 'none',
            transition: 'all 0.2s'
          }}
        >
          🔐 Сменить пароль
        </button>
      </div>

      {message.text && (
        <div style={{
          margin: '1rem',
          padding: '0.75rem',
          borderRadius: '8px',
          backgroundColor: message.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: message.type === 'success' ? '#065f46' : '#991b1b',
          border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}`
        }}>
          {message.text}
        </div>
      )}

      {activeTab === 'profile' && (
        <form onSubmit={handleProfileUpdate} style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '600',
              color: '#374151'
            }}>
              Имя пользователя
            </label>
            <input
              type="text"
              name="username"
              value={profileData.username}
              onChange={handleProfileChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '1rem',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '600',
              color: '#374151'
            }}>
              Email адрес
            </label>
            <input
              type="email"
              name="email"
              value={profileData.email}
              onChange={handleProfileChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '1rem',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '600',
              color: '#374151'
            }}>
              Дата рождения
            </label>
            <input
              type="date"
              name="birth_date"
              value={profileData.birth_date || ''}
              onChange={handleProfileChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '1rem'
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '600',
              color: '#374151'
            }}>
              Пол
            </label>
            <select
              name="gender"
              value={profileData.gender || ''}
              onChange={handleProfileChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '1rem'
              }}
            >
              <option value="">Не указан</option>
              <option value="male">Мужской</option>
              <option value="female">Женский</option>
            </select>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '600',
              color: '#374151'
            }}>
              Контакты (ссылки на соцсети)
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {profileData.contacts.map((contact, index) => (
                <div key={index} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="https://example.com/username"
                    value={contact}
                    onChange={(e) => handleContactChange(index, e.target.value)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  {profileData.contacts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeContact(index)}
                      style={{
                        padding: '0.5rem',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
              Ссылки будут автоматически добавляться при вводе
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              if (!loading) e.target.style.backgroundColor = '#7c3aed';
            }}
            onMouseLeave={(e) => {
              if (!loading) e.target.style.backgroundColor = '#8b5cf6';
            }}
          >
            {loading ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
        </form>
      )}

      {activeTab === 'password' && (
        <form onSubmit={handlePasswordChange} style={{ padding: '2rem' }}>
          <PasswordField
            label="Текущий пароль"
            name="currentPassword"
            value={profileData.currentPassword}
            showPassword={showCurrentPassword}
            setShowPassword={setShowCurrentPassword}
            autoComplete="current-password"
          />

          <PasswordField
            label="Новый пароль"
            name="newPassword"
            value={profileData.newPassword}
            showPassword={showNewPassword}
            setShowPassword={setShowNewPassword}
            autoComplete="new-password"
          />

          <PasswordField
            label="Подтвердите новый пароль"
            name="confirmPassword"
            value={profileData.confirmPassword}
            showPassword={showConfirmPassword}
            setShowPassword={setShowConfirmPassword}
            autoComplete="new-password"
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              if (!loading) e.target.style.backgroundColor = '#7c3aed';
            }}
            onMouseLeave={(e) => {
              if (!loading) e.target.style.backgroundColor = '#8b5cf6';
            }}
          >
            {loading ? 'Смена пароля...' : 'Сменить пароль'}
          </button>
        </form>
      )}
    </div>
  );
}

export default Profile;