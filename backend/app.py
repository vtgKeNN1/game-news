from flask import Flask, jsonify, request
from flask_cors import CORS
import pymysql
import json
from auth import auth_bp, token_required
from comments import comments_bp 
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)

app.register_blueprint(auth_bp)
app.register_blueprint(comments_bp)

db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'game_news',
    'charset': 'utf8mb4'
}

@app.route('/')
def home():
    return jsonify({
        "message": "Game News Backend работает!",
        "status": "OK",
        "version": "1.0"
    })

@app.route('/api/db-test')
def db_test():
    try:
        connection = pymysql.connect(**db_config)
        connection.close()
        return jsonify({"database": "Подключение к базе данных успешно!"})
    except Exception as e:
        return jsonify({"database_error": str(e)})

@app.route('/api/news')
def get_news():
    try:
        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT n.id, n.title, n.content, n.image_url, n.category, n.created_at, u.username as author
                FROM news n
                LEFT JOIN users u ON n.author_id = u.id
                ORDER BY n.created_at DESC
            """)
            news = cursor.fetchall()
            
            news_list = []
            for item in news:
                news_list.append({
                    'id': item[0],
                    'title': item[1],
                    'content': item[2],
                    'image_url': item[3],
                    'category': item[4],
                    'created_at': str(item[5]) if item[5] else None,
                    'author': item[6]
                })
            
        return jsonify(news_list)
    except Exception as e:
        return jsonify({"error": str(e)})
    finally:
        if 'connection' in locals():
            connection.close()

@app.route('/api/news/<int:news_id>', methods=['GET'])
def get_single_news(news_id):
    try:
        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT n.id, n.title, n.content, n.image_url, n.category, n.created_at, u.username as author
                FROM news n
                LEFT JOIN users u ON n.author_id = u.id
                WHERE n.id = %s
            """, (news_id,))
            news_item = cursor.fetchone()
            
            if news_item:
                news_data = {
                    'id': news_item[0],
                    'title': news_item[1],
                    'content': news_item[2],
                    'image_url': news_item[3],
                    'category': news_item[4],
                    'created_at': news_item[5].strftime('%Y-%m-%d %H:%M:%S') if news_item[5] else None,
                    'author': news_item[6]
                }
                return jsonify(news_data)
            else:
                return jsonify({'error': 'Новость не найдена'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'connection' in locals():
            connection.close()

@app.route('/api/news', methods=['POST'])
@token_required
def create_news(current_user):
    try:
        data = request.get_json()
        title = data.get('title')
        content = data.get('content')
        image_url = data.get('image_url', '')
        category = data.get('category', 'Новости')
        
        author_id = current_user['id']

        if not title or not content:
            return jsonify({'error': 'Заголовок и содержание обязательны'}), 400

        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            cursor.execute("""
                INSERT INTO news (title, content, image_url, category, author_id)
                VALUES (%s, %s, %s, %s, %s)
            """, (title, content, image_url, category, author_id))
            connection.commit()

            return jsonify({
                'message': 'Новость создана',
                'id': cursor.lastrowid
            }), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'connection' in locals():
            connection.close()

@app.route('/api/news/<int:news_id>', methods=['PUT'])
@token_required
def update_news(current_user, news_id):
    try:
        data = request.get_json()
        title = data.get('title')
        content = data.get('content')
        image_url = data.get('image_url')
        category = data.get('category')

        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            cursor.execute("SELECT id, author_id FROM news WHERE id = %s", (news_id,))
            news_item = cursor.fetchone()
            
            if not news_item:
                return jsonify({'error': 'Новость не найдена'}), 404
            
            if news_item[1] != current_user['id']:
                return jsonify({'error': 'Недостаточно прав для редактирования этой новости'}), 403

            cursor.execute("""
                UPDATE news 
                SET title = %s, content = %s, image_url = %s, category = %s
                WHERE id = %s
            """, (title, content, image_url, category, news_id))
            connection.commit()

            return jsonify({'message': 'Новость обновлена'})

    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'connection' in locals():
            connection.close()

@app.route('/api/news/<int:news_id>', methods=['DELETE'])
@token_required
def delete_news(current_user, news_id):
    try:
        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            cursor.execute("SELECT id, author_id FROM news WHERE id = %s", (news_id,))
            news_item = cursor.fetchone()
            
            if not news_item:
                return jsonify({'error': 'Новость не найдена'}), 404
            
            if news_item[1] != current_user['id']:
                return jsonify({'error': 'Недостаточно прав для удаления этой новости'}), 403

            cursor.execute("DELETE FROM comments WHERE news_id = %s", (news_id,))
            cursor.execute("DELETE FROM news WHERE id = %s", (news_id,))
            connection.commit()

            return jsonify({'message': 'Новость удалена'})

    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'connection' in locals():
            connection.close()

@app.route('/api/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    data = request.get_json()
    
    try:
        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            
            if 'username' in data and data['username'] != current_user['username']:
                cursor.execute("SELECT id FROM users WHERE username = %s AND id != %s", 
                             (data['username'], current_user['id']))
                if cursor.fetchone():
                    return jsonify({'message': 'Имя пользователя уже занято'}), 400
            
            if 'email' in data and data['email'] != current_user['email']:
                cursor.execute("SELECT id FROM users WHERE email = %s AND id != %s", 
                             (data['email'], current_user['id']))
                if cursor.fetchone():
                    return jsonify({'message': 'Email уже занят'}), 400
            
            update_fields = []
            values = []
            
            if 'username' in data:
                update_fields.append("username = %s")
                values.append(data['username'])
            
            if 'email' in data:
                update_fields.append("email = %s")
                values.append(data['email'])
            
            # Новые поля
            if 'birth_date' in data:
                update_fields.append("birth_date = %s")
                values.append(data['birth_date'] if data['birth_date'] else None)
            
            if 'gender' in data:
                update_fields.append("gender = %s")
                values.append(data['gender'] if data['gender'] else None)
            
            if 'contacts' in data:
                update_fields.append("contacts = %s")
                # Фильтруем пустые контакты
                filtered_contacts = [contact for contact in data['contacts'] if contact.strip()]
                values.append(json.dumps(filtered_contacts) if filtered_contacts else None)
            
            if update_fields:
                values.append(current_user['id'])
                query = f"UPDATE users SET {', '.join(update_fields)} WHERE id = %s"
                cursor.execute(query, values)
                connection.commit()
            
            # Получаем обновленные данные пользователя
            cursor.execute("SELECT id, username, email, birth_date, gender, contacts, created_at FROM users WHERE id = %s", 
                         (current_user['id'],))
            user = cursor.fetchone()
            
            # Парсим contacts из JSON
            contacts = user[5]
            if contacts and isinstance(contacts, str):
                try:
                    contacts = json.loads(contacts)
                except:
                    contacts = []
            else:
                contacts = []
            
            return jsonify({
                'message': 'Профиль успешно обновлен',
                'user': {
                    'id': user[0],
                    'username': user[1],
                    'email': user[2],
                    'birth_date': user[3].strftime('%Y-%m-%d') if user[3] else None,
                    'gender': user[4],
                    'contacts': contacts,
                    'created_at': user[6].strftime('%Y-%m-%d %H:%M:%S') if user[6] else None
                }
            })
            
    except Exception as e:
        print("Ошибка обновления профиля:", e)
        return jsonify({'message': 'Ошибка сервера'}), 500
    finally:
        if 'connection' in locals():
            connection.close()

@app.route('/api/profile/password', methods=['PUT'])
@token_required
def change_password(current_user):
    data = request.get_json()
    
    if not data.get('currentPassword') or not data.get('newPassword'):
        return jsonify({'message': 'Все поля обязательны'}), 400
    
    try:
        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            
            # Получаем пользователя с паролем
            cursor.execute("SELECT password FROM users WHERE id = %s", (current_user['id'],))
            user = cursor.fetchone()
            
            if not user:
                return jsonify({'message': 'Пользователь не найден'}), 404
            
            # Используем check_password_hash из Werkzeug для проверки
            if not check_password_hash(user[0], data['currentPassword']):
                return jsonify({'message': 'Неверный текущий пароль'}), 400
            
            # Используем generate_password_hash из Werkzeug для нового пароля
            new_password_hash = generate_password_hash(data['newPassword'])
            
            # Обновляем пароль
            cursor.execute("UPDATE users SET password = %s WHERE id = %s", 
                         (new_password_hash, current_user['id']))
            connection.commit()
            
            return jsonify({'message': 'Пароль успешно изменен'})
            
    except Exception as e:
        print("Ошибка смены пароля:", e)
        return jsonify({'message': 'Ошибка сервера при смене пароля'}), 500
    finally:
        if 'connection' in locals():
            connection.close()

@app.route('/api/profile/stats', methods=['GET'])
@token_required
def get_user_stats(current_user):
    try:
        connection = pymysql.connect(**db_config)
        with connection.cursor() as cursor:
            
            cursor.execute("SELECT COUNT(*) FROM news WHERE author_id = %s", (current_user['id'],))
            news_count = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(*) FROM comments WHERE user_id = %s", (current_user['id'],))
            comments_count = cursor.fetchone()[0]
            
            return jsonify({
                'news_count': news_count,
                'comments_count': comments_count
            })
            
    except Exception as e:
        print("Ошибка получения статистики:", e)
        return jsonify({'message': 'Ошибка сервера'}), 500
    finally:
        if 'connection' in locals():
            connection.close()

if __name__ == '__main__':
    app.run(debug=True, port=5000)