import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import { getCurrentUser, removeAuth } from "../functions/auth";
import Footer from "../components/Footer";
import { useState, useRef, useEffect } from "react";

function MainLayout() {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const searchInputRef = useRef(null);

  // Восстанавливаем поисковый запрос из URL при загрузке
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchParam = urlParams.get('search');
    if (searchParam) {
      setSearchQuery(decodeURIComponent(searchParam));
    }
  }, [location.search]);

  // Отслеживаем скролл для кнопки "Наверх"
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    removeAuth();
    navigate("/");
    setShowAccountMenu(false);
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchVisible(false);
    }
  };

  const handleSearchButtonClick = () => {
    if (isSearchVisible) {
      setIsSearchVisible(false);
      setSearchQuery("");
      navigate("/");
    } else {
      setIsSearchVisible(true);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const getAvatarContent = () => {
    if (!user) {
      return "👤";
    }
    return user.username ? user.username.charAt(0).toUpperCase() : "U";
  };

  // Фокусируемся на поле ввода при открытии поиска
  useEffect(() => {
    if (isSearchVisible && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchVisible]);

  // Закрываем меню при клике вне его
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showAccountMenu && !event.target.closest('.account-menu')) {
        setShowAccountMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showAccountMenu]);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      color: '#1f2937'
    }}>
      {/* Шапка - темная */}
      <header style={{
        backgroundColor: '#111827',
        color: 'white',
        padding: '1rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #374151',
        boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
        position: 'relative'
      }}>
        {/* Логотип-ссылка на главную */}
        <Link 
          to="/" 
          style={{ 
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            flexShrink: 0
          }}
        >
          <div style={{
            fontSize: '1.8rem',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontFamily: 'Arial Black, sans-serif',
            letterSpacing: '1px'
          }}>
            🎮 GameNews
          </div>
        </Link>

        {/* Центральная часть - поле поиска */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          maxWidth: '500px',
          margin: '0 2rem',
          position: 'relative'
        }}>
          {isSearchVisible ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              position: 'relative'
            }}>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Поиск новостей..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleSearch}
                style={{
                  width: '100%',
                  padding: '0.75rem 3rem 0.75rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid #374151',
                  outline: 'none',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  color: 'white',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease'
                }}
              />
            </div>
          ) : (
            <div style={{ width: '100%' }}></div>
          )}
        </div>

        {/* Правый блок - Поиск и профиль */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '1.5rem',
          flexShrink: 0
        }}>
          {/* Кнопка поиска */}
          <button
            onClick={handleSearchButtonClick}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'white',
              fontSize: '1.3rem',
              cursor: 'pointer',
              padding: '0.5rem',
              borderRadius: '50%',
              transition: 'all 0.2s',
              opacity: 0.8,
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.target.style.opacity = '1';
              e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = '0.8';
              e.target.style.backgroundColor = 'transparent';
            }}
          >
            {isSearchVisible ? '✕' : '🔍'}
          </button>

          {/* Профиль/Аватар */}
          {user ? (
            <div className="account-menu" style={{ display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative' }}>
              <Link 
                to="/create-news" 
                style={{ 
                  color: 'white', 
                  textDecoration: 'none',
                  backgroundColor: '#10b981',
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#059669';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#10b981';
                }}
              >
                Создать
              </Link>
              
              {/* Аватарка с выпадающим меню */}
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                    border: '2px solid rgba(255,255,255,0.2)',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => setShowAccountMenu(!showAccountMenu)}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  {getAvatarContent()}
                </div>

                {/* Выпадающее меню аккаунта */}
                {showAccountMenu && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '0.5rem',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '0.5rem',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                    minWidth: '150px',
                    zIndex: 1000
                  }}>
                    <Link 
                      to="/profile"
                      onClick={() => setShowAccountMenu(false)}
                      style={{
                        display: 'block',
                        padding: '0.75rem 1rem',
                        color: '#1f2937',
                        textDecoration: 'none',
                        borderRadius: '6px',
                        transition: 'all 0.2s',
                        fontSize: '0.9rem'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f3f4f6';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                      }}
                    >
                      👤 Профиль
                    </Link>
                    
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        background: 'transparent',
                        border: 'none',
                        color: '#1f2937',
                        cursor: 'pointer',
                        borderRadius: '6px',
                        textAlign: 'left',
                        fontSize: '0.9rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f3f4f6';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                      }}
                    >
                      🚪 Выйти
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <Link to="/login" style={{ 
                color: 'white', 
                textDecoration: 'none',
                fontSize: '0.9rem',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                transition: 'all 0.2s'
              }}>
                Войти
              </Link>
              <Link to="/register" style={{ 
                color: 'white', 
                textDecoration: 'none',
                fontSize: '0.9rem',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                transition: 'all 0.2s'
              }}>
                Регистрация
              </Link>
            </div>
          )}
        </div>
      </header>
      
      {/* Основной контент */}
      <main style={{ 
        flex: 1, 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: '2rem 1rem', 
        width: '100%',
        backgroundColor: '#f8fafc',
        color: '#1f2937'
      }}>
        <Outlet />
      </main>

      <Footer />

      {/* Кнопка "Наверх" */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
            border: 'none',
            color: 'white',
            fontSize: '1.5rem',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)',
            zIndex: 1000,
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          ↑
        </button>
      )}
    </div>
  );
}

export default MainLayout;