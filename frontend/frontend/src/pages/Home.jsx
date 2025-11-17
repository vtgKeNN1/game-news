import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../functions/api";

function Home() {
  const [news, setNews] = useState([]);
  const [filteredNews, setFilteredNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [newsPerPage] = useState(10);
  const location = useLocation();

  useEffect(() => {
    api.get("/api/news")
      .then(response => {
        const newsData = response.data;
        setNews(newsData);
        
        // Получаем уникальные категории
        const uniqueCategories = [...new Set(newsData.map(item => item.category))];
        setCategories(uniqueCategories);
        
        setLoading(false);
      })
      .catch(error => {
        console.error("Ошибка загрузки новостей:", error);
        setLoading(false);
      });
  }, []);

  // Обрабатываем поисковый запрос из URL
  useEffect(() => {
    if (news.length > 0) {
      const urlParams = new URLSearchParams(location.search);
      const searchQuery = urlParams.get('search');
      
      let filtered = [...news];
      
      // Применяем поиск, если есть запрос
      if (searchQuery) {
        const searchTerm = searchQuery.toLowerCase();
        filtered = filtered.filter(item => 
          item.title.toLowerCase().includes(searchTerm) ||
          item.content.toLowerCase().includes(searchTerm)
        );
      }
      
      // Применяем фильтр по категории
      if (selectedCategory) {
        filtered = filtered.filter(item => item.category === selectedCategory);
      }
      
      setFilteredNews(filtered);
      setCurrentPage(1); // Сбрасываем на первую страницу при изменении фильтров
    }
  }, [news, location.search, selectedCategory]);

  // Функция для прокрутки вверх
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Получаем текущие новости для отображения
  const indexOfLastNews = currentPage * newsPerPage;
  const indexOfFirstNews = indexOfLastNews - newsPerPage;
  const currentNews = filteredNews.slice(indexOfFirstNews, indexOfLastNews);

  // Общее количество страниц
  const totalPages = Math.ceil(filteredNews.length / newsPerPage);

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    setTimeout(scrollToTop, 100);
  };

  // Функция для смены страницы с прокруткой
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    setTimeout(scrollToTop, 100);
  };

  // Отдельные функции для кнопок Назад/Вперед
  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      setTimeout(scrollToTop, 100);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      setTimeout(scrollToTop, 100);
    }
  };

  // Функция для генерации номеров страниц
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }
    
    return pageNumbers;
  };

  // Получаем поисковый запрос из URL для отображения
  const getSearchQuery = () => {
    const urlParams = new URLSearchParams(location.search);
    return urlParams.get('search');
  };

  if (loading) return <div>Загрузка новостей...</div>;

  return (
    <div style={{ padding: '2rem 0' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
        Последние игровые новости
      </h1>
      
      {/* Отображение поискового запроса, если есть */}
      {getSearchQuery() && (
        <div style={{ 
          marginBottom: '1rem',
          padding: '0.75rem',
          backgroundColor: '#e0f2fe',
          border: '1px solid #bae6fd',
          borderRadius: '0.5rem',
          color: '#0369a1'
        }}>
          🔍 Результаты поиска по запросу: "<strong>{getSearchQuery()}</strong>"
          <Link 
            to="/" 
            style={{ 
              marginLeft: '1rem',
              color: '#0891b2',
              textDecoration: 'none',
              fontSize: '0.875rem'
            }}
          >
            ✕ Очистить поиск
          </Link>
        </div>
      )}
      
      {/* Фильтр по категориям */}
      <div style={{ 
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap'
      }}>
        <select
          value={selectedCategory}
          onChange={(e) => handleCategoryFilter(e.target.value)}
          style={{
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            minWidth: '200px',
            backgroundColor: 'white',
            cursor: 'pointer'
          }}
        >
          <option value="">Все категории</option>
          {categories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        {/* Счетчик найденных новостей */}
        <div style={{ 
          color: '#6b7280', 
          fontSize: '0.875rem'
        }}>
          Найдено новостей: {filteredNews.length} | Страница {currentPage} из {totalPages}
        </div>
      </div>
      
      <div>
        {currentNews.map(item => (
          <div key={item.id} style={{
            display: 'flex',
            background: 'white',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            border: '2px solid #e5e7eb',
            marginBottom: '1.5rem',
            minHeight: '200px',
            position: 'relative',
            transition: 'all 0.3s ease',
            // Добавляем эффект при наведении
            ':hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 15px rgba(0, 0, 0, 0.15)',
              borderColor: '#8b5cf6'
            }
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 15px rgba(0, 0, 0, 0.15)';
            e.currentTarget.style.borderColor = '#8b5cf6';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
            e.currentTarget.style.borderColor = '#e5e7eb';
          }}
          >
            {/* Декоративная левая полоска */}
            <div style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '4px',
              background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
              borderRadius: '12px 0 0 12px'
            }}></div>
            
            {/* Изображение слева */}
            {item.image_url && (
              <div style={{ 
                width: '250px', 
                flexShrink: 0,
                marginLeft: '4px', // Отступ от декоративной полоски
                position: 'relative',
                overflow: 'hidden'
              }}>
                <img 
                  src={item.image_url} 
                  alt={item.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'scale(1)';
                  }}
                />
                {/* Градиент поверх изображения для красоты */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '30%',
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.3), transparent)'
                }}></div>
              </div>
            )}
            
            {/* Контент справа */}
            <div style={{
              padding: '1.5rem',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}>
              <div>
                {/* Заголовок */}
                <h3 style={{ 
                  fontSize: '1.25rem', 
                  fontWeight: 'bold', 
                  margin: '0 0 0.5rem 0',
                  lineHeight: '1.4',
                  color: '#1f2937',
                  paddingRight: '1rem'
                }}>
                  {item.title}
                </h3>

                {/* Мета-информация: дата и категория */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem',
                  marginBottom: '0.75rem',
                  flexWrap: 'wrap'
                }}>
                  <span style={{ 
                    color: '#6b7280', 
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    <span style={{ fontSize: '1rem' }}>📅</span>
                    {new Date(item.created_at).toLocaleDateString('ru-RU', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                  <span style={{ 
                    display: 'inline-block',
                    backgroundColor: '#f3f4f6',
                    color: '#4b5563',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '20px',
                    fontWeight: '600',
                    fontSize: '0.75rem',
                    border: '1px solid #e5e7eb'
                  }}>
                    {item.category}
                  </span>
                </div>

                {/* Краткое содержание */}
                <p style={{ 
                  color: '#6b7280',
                  lineHeight: '1.5',
                  marginBottom: '1rem',
                  fontSize: '0.95rem'
                }}>
                  {item.content.length > 150 
                    ? `${item.content.substring(0, 150)}...` 
                    : item.content
                  }
                </p>
              </div>

              {/* Нижняя часть: комменты и ссылка */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                paddingTop: '1rem',
                borderTop: '1px solid #f3f4f6'
              }}>
                <span style={{ 
                  color: '#6b7280', 
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}>
                  <span style={{ fontSize: '1rem' }}>💬</span>
                  Комментарии: 0
                </span>
                <Link 
                  to={`/news/${item.id}`}
                  style={{
                    color: '#8b5cf6',
                    textDecoration: 'none',
                    fontWeight: '600',
                    fontSize: '0.875rem',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    backgroundColor: '#f3f4f6',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#8b5cf6';
                    e.target.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#f3f4f6';
                    e.target.style.color = '#8b5cf6';
                  }}
                >
                  Читать далее 
                  <span style={{ marginLeft: '0.25rem' }}>→</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
        
        {filteredNews.length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem',
            color: '#6b7280',
            backgroundColor: 'white',
            borderRadius: '12px',
            border: '2px solid #f3f4f6',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📰</div>
            <h3 style={{ marginBottom: '0.5rem', color: '#374151' }}>
              {getSearchQuery() ? 'По вашему запросу ничего не найдено' : 'Новости не найдены'}
            </h3>
            <p style={{ color: '#9ca3af' }}>
              {getSearchQuery() 
                ? 'Попробуйте изменить поисковый запрос или выбрать другую категорию' 
                : 'Попробуйте выбрать другую категорию или зайти позже'
              }
            </p>
          </div>
        )}
      </div>

      {/* Пагинация */}
      {totalPages > 1 && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          marginTop: '2rem',
          gap: '0.5rem',
          flexWrap: 'wrap'
        }}>
          {/* Кнопка "Назад" */}
          <button
            onClick={goToPreviousPage}
            disabled={currentPage === 1}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: currentPage === 1 ? '#f3f4f6' : '#8b5cf6',
              color: currentPage === 1 ? '#9ca3af' : 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              fontSize: '0.875rem',
              transition: 'all 0.2s',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              if (currentPage !== 1) {
                e.target.style.backgroundColor = '#7c3aed';
              }
            }}
            onMouseLeave={(e) => {
              if (currentPage !== 1) {
                e.target.style.backgroundColor = '#8b5cf6';
              }
            }}
          >
            ← 
          </button>

          {/* Номера страниц */}
          {getPageNumbers().map(number => (
            <button
              key={number}
              onClick={() => paginate(number)}
              style={{
                padding: '0.5rem 0.75rem',
                backgroundColor: currentPage === number ? '#8b5cf6' : 'white',
                color: currentPage === number ? 'white' : '#8b5cf6',
                border: `2px solid ${currentPage === number ? '#8b5cf6' : '#e5e7eb'}`,
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: currentPage === number ? '600' : '400',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (currentPage !== number) {
                  e.target.style.backgroundColor = '#f3f4f6';
                  e.target.style.borderColor = '#8b5cf6';
                }
              }}
              onMouseLeave={(e) => {
                if (currentPage !== number) {
                  e.target.style.backgroundColor = 'white';
                  e.target.style.borderColor = '#e5e7eb';
                }
              }}
            >
              {number}
            </button>
          ))}

          {/* Кнопка "Вперед" */}
          <button
            onClick={goToNextPage}
            disabled={currentPage === totalPages}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: currentPage === totalPages ? '#f3f4f6' : '#8b5cf6',
              color: currentPage === totalPages ? '#9ca3af' : 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              fontSize: '0.875rem',
              transition: 'all 0.2s',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              if (currentPage !== totalPages) {
                e.target.style.backgroundColor = '#7c3aed';
              }
            }}
            onMouseLeave={(e) => {
              if (currentPage !== totalPages) {
                e.target.style.backgroundColor = '#8b5cf6';
              }
            }}
          >
             →
          </button>
        </div>
      )}
    </div>
  );
}

export default Home;