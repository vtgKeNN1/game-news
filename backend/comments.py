from flask import Blueprint, request, jsonify
import pymysql
import jwt

comments_bp = Blueprint('comments', __name__)

# 🔥 ВАЖНО: Должен совпадать с auth.py!
SECRET_KEY = 'your-secret-key-change-in-production'

# Настройки базы данных
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'game_news',
    'charset': 'utf8mb4'
}

# Функция для проверки JWT токена
def verify_token(token):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

# Функция для получения user_id из токена
def get_user_id_from_token():
    token = request.headers.get('Authorization')
    if not token or not token.startswith('Bearer '):
        return None
    
    token = token.split(' ')[1]
    payload = verify_token(token)
    return payload.get('user_id') if payload else None

# Получить комментарии для новости
@comments_bp.route('/api/news/<int:news_id>/comments', methods=['GET'])
def get_comments(news_id):
    try:
        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT c.*, u.username 
                FROM comments c 
                JOIN users u ON c.user_id = u.id 
                WHERE c.news_id = %s 
                ORDER BY c.created_at DESC
            """, (news_id,))
            
            comments = cursor.fetchall()
            comments_list = []
            for comment in comments:
                comments_list.append({
                    'id': comment[0],
                    'news_id': comment[1],
                    'user_id': comment[2],
                    'content': comment[3],  # text из БД, но отдаем как content
                    'created_at': comment[4].strftime('%Y-%m-%d %H:%M:%S'),
                    'username': comment[5]
                })
            
        return jsonify(comments_list)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        connection.close()

# Добавить комментарий
@comments_bp.route('/api/news/<int:news_id>/comments', methods=['POST'])
def add_comment(news_id):
    try:
        # Получаем user_id из токена
        user_id = get_user_id_from_token()
        if not user_id:
            return jsonify({'error': 'Необходима авторизация'}), 401

        data = request.get_json()
        text = data.get('content', '').strip()
        
        if not text:
            return jsonify({'error': 'Комментарий не может быть пустым'}), 400

        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            # Проверяем существует ли пользователь
            cursor.execute("SELECT username FROM users WHERE id = %s", (user_id,))
            user = cursor.fetchone()
            if not user:
                return jsonify({'error': 'Пользователь не найден'}), 404

            # Добавляем комментарий
            cursor.execute(
                "INSERT INTO comments (news_id, user_id, text) VALUES (%s, %s, %s)",
                (news_id, user_id, text)
            )
            connection.commit()
            
            return jsonify({
                'success': True,
                'message': 'Комментарий добавлен',
                'comment_id': cursor.lastrowid,
                'username': user[0]
            })
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        connection.close()

# Удалить комментарий
@comments_bp.route('/api/comments/<int:comment_id>', methods=['DELETE'])
def delete_comment(comment_id):
    user_id = get_user_id_from_token()
    if not user_id:
        return jsonify({'error': 'Необходима авторизация'}), 401
    
    try:
        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            # Проверяем владельца комментария
            cursor.execute("SELECT user_id FROM comments WHERE id = %s", (comment_id,))
            comment = cursor.fetchone()
            
            if not comment:
                return jsonify({'error': 'Комментарий не найден'}), 404
                
            if comment[0] != user_id:
                return jsonify({'error': 'Нет прав на удаление'}), 403
            
            cursor.execute("DELETE FROM comments WHERE id = %s", (comment_id,))
            connection.commit()
            
            return jsonify({'message': 'Комментарий удален'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        connection.close()

# Тестовый эндпоинт
@comments_bp.route('/api/comments/test', methods=['GET'])
def test_comments():
    return jsonify({
        'success': True,
        'message': 'Comments API работает!'
    })

