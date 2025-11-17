from flask import Blueprint, request, jsonify
import pymysql
import jwt
import datetime
import functools
from werkzeug.security import generate_password_hash, check_password_hash

auth_bp = Blueprint('auth', __name__)

# Секретный ключ для JWT
SECRET_KEY = 'your-secret-key-change-in-production'

# Настройки базы данных
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'game_news',
    'charset': 'utf8mb4'
}

# Декоратор для проверки JWT токена
def token_required(f):
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        # Проверяем заголовок Authorization
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                # Извлекаем токен из заголовка "Bearer <token>"
                if auth_header.startswith('Bearer '):
                    token = auth_header.split(' ')[1]
                else:
                    token = auth_header
            except IndexError:
                return jsonify({'error': 'Неверный формат токена'}), 401
        
        if not token:
            return jsonify({'error': 'Токен отсутствует'}), 401
        
        try:
            # Декодируем токен
            data = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
            
            # Получаем пользователя из базы данных
            connection = pymysql.connect(**db_config)
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT id, username, email, created_at FROM users WHERE id = %s", 
                    (data['user_id'],)
                )
                user = cursor.fetchone()
                
                if not user:
                    return jsonify({'error': 'Пользователь не найден'}), 401
                
                current_user = {
                    'id': user[0],
                    'username': user[1],
                    'email': user[2],
                    'created_at': user[3]
                }
                
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Токен истек'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Неверный токен'}), 401
        except Exception as e:
            print("Ошибка проверки токена:", e)
            return jsonify({'error': 'Ошибка проверки токена'}), 401
        finally:
            if 'connection' in locals():
                connection.close()
        
        return f(current_user, *args, **kwargs)
    
    return decorated

@auth_bp.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')

        if not username or not email or not password:
            return jsonify({'error': 'Все поля обязательны'}), 400

        if len(password) < 6:
            return jsonify({'error': 'Пароль должен содержать минимум 6 символов'}), 400

        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            # Проверяем существует ли пользователь
            cursor.execute("SELECT id FROM users WHERE username = %s OR email = %s", (username, email))
            if cursor.fetchone():
                return jsonify({'error': 'Пользователь с таким именем или email уже существует'}), 400

            # Хэшируем пароль и создаем пользователя
            hashed_password = generate_password_hash(password)
            cursor.execute(
                "INSERT INTO users (username, email, password) VALUES (%s, %s, %s)",
                (username, email, hashed_password)
            )
            connection.commit()

            # Создаем JWT токен
            user_id = cursor.lastrowid
            token = jwt.encode({
                'user_id': user_id,
                'username': username,
                'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
            }, SECRET_KEY, algorithm='HS256')

            # Получаем данные созданного пользователя
            cursor.execute("SELECT id, username, email, created_at FROM users WHERE id = %s", (user_id,))
            user_data = cursor.fetchone()

            return jsonify({
                'message': 'Пользователь успешно создан',
                'token': token,
                'user': {
                    'id': user_data[0],
                    'username': user_data[1],
                    'email': user_data[2],
                    'created_at': user_data[3].strftime('%Y-%m-%d %H:%M:%S') if user_data[3] else None
                }
            }), 201

    except Exception as e:
        print("Ошибка регистрации:", e)
        return jsonify({'error': 'Ошибка сервера'}), 500
    finally:
        if 'connection' in locals():
            connection.close()

@auth_bp.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'error': 'Имя пользователя и пароль обязательны'}), 400

        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id, username, email, password, created_at FROM users WHERE username = %s", 
                (username,)
            )
            user = cursor.fetchone()

            if user and check_password_hash(user[3], password):
                token = jwt.encode({
                    'user_id': user[0],
                    'username': user[1],
                    'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
                }, SECRET_KEY, algorithm='HS256')

                return jsonify({
                    'message': 'Вход выполнен успешно',
                    'token': token,
                    'user': {
                        'id': user[0],
                        'username': user[1],
                        'email': user[2],
                        'created_at': user[4].strftime('%Y-%m-%d %H:%M:%S') if user[4] else None
                    }
                })
            else:
                return jsonify({'error': 'Неверное имя пользователя или пароль'}), 401

    except Exception as e:
        print("Ошибка входа:", e)
        return jsonify({'error': 'Ошибка сервера'}), 500
    finally:
        if 'connection' in locals():
            connection.close()

# Эндпоинт для проверки токена
@auth_bp.route('/api/verify-token', methods=['GET'])
@token_required
def verify_token(current_user):
    return jsonify({
        'message': 'Токен действителен',
        'user': current_user
    })

# Эндпоинт для получения информации о текущем пользователе
@auth_bp.route('/api/me', methods=['GET'])
@token_required
def get_current_user(current_user):
    return jsonify({
        'user': current_user
    })