import React, { useState, useEffect } from 'react';
import api from '../functions/api';
import { getCurrentUser, isAuthenticated } from '../functions/auth';

const CommentsSection = ({ newsId }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [currentUser, setCurrentUser] = useState(null);

    // Загрузка комментариев
    const fetchComments = async () => {
        try {
            const response = await api.get(`/api/news/${newsId}/comments`);
            setComments(response.data);
        } catch (error) {
            console.error('Ошибка загрузки комментариев:', error);
            setError('Не удалось загрузить комментарии');
        }
    };

    // Добавление комментария
    const addComment = async () => {
        if (!newComment.trim()) {
            setError('Введите текст комментария');
            return;
        }

        if (!isAuthenticated()) {
            setError('Войдите, чтобы оставить комментарий');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await api.post(`/api/news/${newsId}/comments`, {
                content: newComment
            });

            if (response.data.success) {
                setNewComment('');
                setSuccess('Комментарий успешно добавлен!');
                
                // Сразу добавляем новый комментарий в список
                const newCommentObj = {
                    id: response.data.comment_id,
                    news_id: newsId,
                    user_id: currentUser?.id,
                    content: newComment,
                    created_at: new Date().toISOString(),
                    username: response.data.username || currentUser?.username
                };
                
                setComments(prev => [newCommentObj, ...prev]);
            }
        } catch (error) {
            console.error('Ошибка добавления комментария:', error);
            setError(error.response?.data?.error || 'Не удалось добавить комментарий');
        } finally {
            setLoading(false);
        }
    };

    // Удаление комментария
    const deleteComment = async (commentId) => {
        if (!window.confirm('Удалить комментарий?')) return;

        try {
            await api.delete(`/api/comments/${commentId}`);
            setComments(prev => prev.filter(comment => comment.id !== commentId));
            setSuccess('Комментарий удален');
        } catch (error) {
            console.error('Ошибка удаления комментария:', error);
            setError(error.response?.data?.error || 'Не удалось удалить комментарий');
        }
    };

    // Загружаем комментарии при монтировании
    useEffect(() => {
        fetchComments();
        setCurrentUser(getCurrentUser());
    }, [newsId]);

    // Очищаем сообщения при изменении текста
    useEffect(() => {
        if (newComment) {
            setError('');
        }
    }, [newComment]);

    // Функция для проверки владельца комментария
    const isCommentOwner = (comment) => {
        return currentUser && comment.user_id === currentUser.id;
    };

    return (
        <div style={{ 
            marginTop: '3rem', 
            padding: '2rem',
            background: '#f8f9fa',
            borderRadius: '12px',
            border: '1px solid #e9ecef'
        }}>
            <h3 style={{ 
                marginBottom: '1.5rem',
                color: '#333',
                fontSize: '1.5rem',
                borderBottom: '2px solid #007bff',
                paddingBottom: '0.5rem'
            }}>
                💬 Комментарии ({comments.length})
            </h3>
            
            {/* Форма добавления комментария */}
            {isAuthenticated() ? (
                <div style={{ 
                    marginBottom: '2rem', 
                    padding: '1.5rem',
                    background: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <div style={{ 
                        marginBottom: '1rem',
                        color: '#666',
                        fontSize: '0.9rem'
                    }}>
                        Вы вошли как: <strong>{currentUser?.username}</strong>
                    </div>
                    
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Напишите ваш комментарий..."
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            minHeight: '100px',
                            fontSize: '1rem',
                            resize: 'vertical',
                            fontFamily: 'inherit'
                        }}
                    />
                    
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginTop: '1rem'
                    }}>
                        <span style={{ 
                            color: '#666', 
                            fontSize: '0.9rem' 
                        }}>
                            {newComment.length}/1000 символов
                        </span>
                        
                        <button 
                            onClick={addComment}
                            disabled={loading || !newComment.trim()}
                            style={{
                                padding: '0.75rem 2rem',
                                background: loading || !newComment.trim() ? '#ccc' : '#007bff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: loading || !newComment.trim() ? 'not-allowed' : 'pointer',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                                transition: 'background 0.2s'
                            }}
                        >
                            {loading ? ' Отправка...' : ' Отправить'}
                        </button>
                    </div>
                </div>
            ) : (
                <div style={{ 
                    padding: '1.5rem',
                    marginBottom: '2rem',
                    background: '#fff3cd',
                    color: '#856404',
                    border: '1px solid #ffeaa7',
                    borderRadius: '8px',
                    textAlign: 'center'
                }}>
                    🔐 Войдите, чтобы оставить комментарий
                </div>
            )}

            {/* Сообщения */}
            {error && (
                <div style={{ 
                    padding: '1rem',
                    marginBottom: '1rem',
                    background: '#f8d7da',
                    color: '#721c24',
                    border: '1px solid #f5c6cb',
                    borderRadius: '6px'
                }}>
                    ❌ {error}
                </div>
            )}
            
            {success && (
                <div style={{ 
                    padding: '1rem',
                    marginBottom: '1rem',
                    background: '#d1edff',
                    color: '#0c5460',
                    border: '1px solid #b8daff',
                    borderRadius: '6px'
                }}>
                    ✅ {success}
                </div>
            )}

            {/* Список комментариев */}
            <div>
                {comments.length === 0 ? (
                    <div style={{ 
                        textAlign: 'center', 
                        padding: '3rem',
                        color: '#666',
                        background: 'white',
                        borderRadius: '8px',
                        border: '1px dashed #ddd'
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
                        <p style={{ fontSize: '1.1rem', margin: 0 }}>
                            Пока нет комментариев.
                        </p>
                        <p style={{ margin: '0.5rem 0 0 0', color: '#888' }}>
                            Будьте первым, кто оставит комментарий!
                        </p>
                    </div>
                ) : (
                    comments.map(comment => (
                        <div key={comment.id} style={{
                            padding: '1.5rem',
                            marginBottom: '1rem',
                            background: 'white',
                            border: '1px solid #e9ecef',
                            borderRadius: '8px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                            position: 'relative'
                        }}>
                            {/* Заголовок комментария */}
                            <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'flex-start',
                                marginBottom: '0.75rem',
                                flexWrap: 'wrap',
                                gap: '0.5rem'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <strong style={{ 
                                        color: '#333',
                                        fontSize: '1rem'
                                    }}>
                                        {comment.username}
                                    </strong>
                                    {currentUser && isCommentOwner(comment) && (
                                        <span style={{
                                            background: '#007bff',
                                            color: 'white',
                                            padding: '0.2rem 0.5rem',
                                            borderRadius: '12px',
                                            fontSize: '0.7rem',
                                            fontWeight: 'bold'
                                        }}>
                                            Вы
                                        </span>
                                    )}
                                </div>
                                
                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.5rem',
                                    flexWrap: 'wrap'
                                }}>
                                    <span style={{ 
                                        color: '#6c757d', 
                                        fontSize: '0.8rem' 
                                    }}>
                                        {new Date(comment.created_at).toLocaleDateString('ru-RU', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </span>
                                    
                                    {/* Кнопка удаления для своих комментариев */}
                                    {currentUser && isCommentOwner(comment) && (
                                        <button
                                            onClick={() => deleteComment(comment.id)}
                                            style={{
                                                background: '#dc3545',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                padding: '0.25rem 0.5rem',
                                                fontSize: '0.7rem',
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap'
                                            }}
                                        >
                                             Удалить
                                        </button>
                                    )}
                                </div>
                            </div>
                            
                            {/* Текст комментария */}
                            <p style={{ 
                                margin: 0, 
                                lineHeight: '1.6',
                                color: '#555',
                                fontSize: '1rem'
                            }}>
                                {comment.content}
                            </p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default CommentsSection;