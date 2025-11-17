// Сохраняем данные пользователя в localStorage
export const saveAuth = (token, user) => {
  localStorage.setItem('auth', JSON.stringify({ token, user }));
};

// Получаем данные пользователя из localStorage
export const getAuth = () => {
  const auth = localStorage.getItem('auth');
  return auth ? JSON.parse(auth) : null;
};

// Удаляем данные пользователя (выход)
export const removeAuth = () => {
  localStorage.removeItem('auth');
};

// Получаем текущего пользователя
export const getCurrentUser = () => {
  const auth = getAuth();
  return auth ? auth.user : null;
};

// Проверяем авторизован ли пользователь
export const isAuthenticated = () => {
  return !!getAuth();
};

// ⭐ ДОБАВЛЯЕМ НОВЫЕ ФУНКЦИИ ДЛЯ РАБОТЫ С API:

// Получаем токен
export const getToken = () => {
  const auth = getAuth();
  return auth ? auth.token : null;
};

// Получаем заголовки для авторизованных запросов
export const getAuthHeaders = () => {
  const token = getToken();
  if (token) {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }
  return {
    'Content-Type': 'application/json'
  };
};