import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../functions/api";
import { getCurrentUser } from "../functions/auth";
import CommentsSection from "../components/CommentsSection";

function NewsDetail() {
  const { id } = useParams();
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setUser(getCurrentUser());
    api.get(`/api/news/${id}`)
      .then(response => {
        setNews(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error("Ошибка загрузки новости:", error);
        setLoading(false);
      });
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm("Вы уверены, что хотите удалить эту новость?")) {
      try {
        await api.delete(`/api/news/${id}`);
        navigate("/");
      } catch (error) {
        console.error("Ошибка удаления новости:", error);
        alert("Ошибка удаления новости");
      }
    }
  };

  if (loading) return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '50vh',
      fontSize: '1.2rem',
      color: '#666'
    }}>
      Загрузка новости...
    </div>
  );
  
  if (!news) return (
    <div style={{ 
      textAlign: 'center', 
      padding: '4rem 2rem',
      color: '#666'
    }}>
      <h2>Новость не найдена</h2>
      <Link 
        to="/" 
        style={{ 
          color: '#2563eb', 
          textDecoration: 'none',
          marginTop: '1rem',
          display: 'inline-block'
        }}
      >
        ← Вернуться к новостям
      </Link>
    </div>
  );

  return (
    <div style={{ margin: '2rem 0', minHeight: '80vh' }}>
      <Link 
        to="/" 
        style={{ 
          color: '#2563eb', 
          textDecoration: 'none',
          marginBottom: '1.5rem',
          display: 'inline-block',
          fontSize: '1rem',
          fontWeight: '500'
        }}
      >
        ← Назад к новостям
      </Link>
      
      <article style={{ 
        maxWidth: '800px', 
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        padding: '2.5rem',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
        border: '1px solid #e5e7eb'
      }}>
        {/* Категория */}
        <div style={{ 
          display: 'inline-block',
          backgroundColor: '#dbeafe',
          color: '#2563eb',
          padding: '0.4rem 1rem',
          borderRadius: '20px',
          fontWeight: '600',
          fontSize: '0.85rem',
          marginBottom: '1rem'
        }}>
          {news.category}
        </div>
        
        {/* Заголовок */}
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: 'bold', 
          margin: '0 0 1.5rem 0',
          lineHeight: '1.2',
          color: '#1f2937'
        }}>
          {news.title}
        </h1>
        
        {/* Мета-информация */}
        <div style={{ 
          color: '#6b7280', 
          fontSize: '0.95rem',
          marginBottom: '2.5rem',
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          padding: '1rem 0',
          borderBottom: '1px solid #f3f4f6'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontWeight: '500' }}>📅</span>
            <span>Опубликовано: {new Date(news.created_at).toLocaleDateString('ru-RU', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</span>
          </div>
          
          {news.author && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontWeight: '500' }}>👤</span>
              <span>Автор: {news.author}</span>
            </div>
          )}
        </div>
        
        {/* Изображение */}
        {news.image_url && (
          <img 
            src={news.image_url} 
            alt={news.title}
            style={{ 
              width: '100%', 
              height: 'auto', 
              borderRadius: '12px',
              marginBottom: '2.5rem',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
            }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        )}
        
        {/* Содержание */}
        <div style={{ 
          fontSize: '1.125rem', 
          lineHeight: '1.8',
          color: '#4b5563',
          marginBottom: '3rem'
        }}>
          {news.content.split('\n').map((paragraph, index) => (
            <p key={index} style={{ marginBottom: '1.5rem' }}>
              {paragraph}
            </p>
          ))}
        </div>

        {/* Кнопки управления внизу - менее заметные */}
        {user && (
          <div style={{ 
            marginBottom: '3rem',
            paddingTop: '2rem',
            borderTop: '1px solid #e5e7eb',
            display: 'flex', 
            gap: '0.75rem',
            justifyContent: 'flex-end',
            flexWrap: 'wrap'
          }}>
            <Link 
              to={`/edit-news/${id}`}
              style={{
                backgroundColor: 'transparent',
                color: '#6b7280',
                border: '1px solid #d1d5db',
                padding: '0.4rem 1rem',
                borderRadius: '6px',
                textDecoration: 'none',
                fontSize: '0.85rem',
                fontWeight: '500',
                transition: 'all 0.2s',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#f9fafb';
                e.target.style.color = '#374151';
                e.target.style.borderColor = '#9ca3af';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#6b7280';
                e.target.style.borderColor = '#d1d5db';
              }}
            >
              Редактировать
            </Link>
            <button
              onClick={handleDelete}
              style={{
                backgroundColor: 'transparent',
                color: '#6b7280',
                border: '1px solid #d1d5db',
                padding: '0.4rem 1rem',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: '500',
                transition: 'all 0.2s',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#fef2f2';
                e.target.style.color = '#dc2626';
                e.target.style.borderColor = '#fca5a5';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#6b7280';
                e.target.style.borderColor = '#d1d5db';
              }}
            >
              Удалить
            </button>
          </div>
        )}

        {/* Секция комментариев */}
        <CommentsSection newsId={news.id} />
      </article>
    </div>
  );
}

export default NewsDetail;