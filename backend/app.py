
from flask import Flask, jsonify, request
from flask_cors import CORS
import psycopg2
from psycopg2.extras import RealDictCursor
import logging
from datetime import datetime, timedelta
import os
from functools import wraps
import numpy as np
from sklearn.linear_model import LinearRegression
import warnings
warnings.filterwarnings('ignore')

# Configuration du logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s | %(levelname)s | %(message)s'
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Permettre les requêtes cross-origin pour le frontend

# Configuration de la base de données
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'port': os.getenv('DB_PORT', '5432'),
    'database': os.getenv('DB_NAME', 'weatherdb'),
    'user': os.getenv('DB_USER', 'admin'),
    'password': os.getenv('DB_PASSWORD', 'admin123')
}

def get_db_connection():
    """Créer une connexion à la base de données"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        return conn
    except Exception as e:
        logger.error(f"Erreur connexion DB: {e}")
        return None

def handle_db_errors(f):
    """Décorateur pour gérer les erreurs de base de données"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except Exception as e:
            logger.error(f"Erreur dans {f.__name__}: {e}")
            return jsonify({'error': 'Erreur base de données', 'message': str(e)}), 500
    return decorated_function

@app.route('/api/health', methods=['GET'])
def health_check():
    """Vérification de l'état de l'API et de la base de données"""
    try:
        conn = get_db_connection()
        if conn:
            with conn.cursor() as cursor:
                cursor.execute("SELECT 1")
                conn.close()
            return jsonify({
                'status': 'healthy',
                'timestamp': datetime.now().isoformat(),
                'database': 'connected'
            })
        else:
            return jsonify({
                'status': 'unhealthy',
                'timestamp': datetime.now().isoformat(),
                'database': 'disconnected'
            }), 503
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'timestamp': datetime.now().isoformat(),
            'error': str(e)
        }), 503

@app.route('/api/weather/current', methods=['GET'])
@handle_db_errors
def get_current_weather():
    """Récupérer les données météo actuelles (dernières 24h)"""
    city = request.args.get('city')
    limit = int(request.args.get('limit', 100))
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Connexion base de données impossible'}), 500
    
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            query = """
                SELECT 
                    city,
                    datetime,
                    temp_celsius,
                    humidity_pct,
                    wind_speed_ms,
                    pressure,
                    weather_description,
                    weather_main
                FROM weather_data 
                WHERE datetime >= NOW() - INTERVAL '24 hours'
            """
            
            if city:
                query += " AND LOWER(city) = LOWER(%s)"
                cursor.execute(query + " ORDER BY datetime DESC LIMIT %s", (city, limit))
            else:
                cursor.execute(query + " ORDER BY datetime DESC LIMIT %s", (limit,))
            
            results = cursor.fetchall()
            
            # Convertir en format attendu par le frontend
            data = []
            for row in results:
                data.append({
                    'city': row['city'],
                    'datetime': row['datetime'].isoformat() if row['datetime'] else None,
                    'temp_celsius': float(row['temp_celsius']) if row['temp_celsius'] else 0,
                    'humidity_pct': float(row['humidity_pct']) if row['humidity_pct'] else 0,
                    'wind_speed_ms': float(row['wind_speed_ms']) if row['wind_speed_ms'] else 0,
                    'pressure': float(row['pressure']) if row['pressure'] else 0,
                    'weather_description': row['weather_description'] or 'N/A'
                })
            
            return jsonify(data)
            
    finally:
        conn.close()

@app.route('/api/weather/hourly', methods=['GET'])
@handle_db_errors
def get_hourly_averages():
    """Récupérer les moyennes horaires"""
    city = request.args.get('city')
    hours = int(request.args.get('hours', 48))  # Dernières 48h par défaut
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Connexion base de données impossible'}), 500
    
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            query = """
                SELECT 
                    city,
                    hour_start,
                    avg_temp,
                    avg_humidity,
                    avg_wind_speed,
                    avg_pressure,
                    measurements_count,
                    min_temp,
                    max_temp
                FROM hourly_averages 
                WHERE hour_start >= NOW() - INTERVAL '%s hours'
            """ % hours
            
            if city:
                query += " AND LOWER(city) = LOWER(%s)"
                cursor.execute(query + " ORDER BY hour_start DESC", (city,))
            else:
                cursor.execute(query + " ORDER BY hour_start DESC")
            
            results = cursor.fetchall()
            
            data = []
            for row in results:
                data.append({
                    'city': row['city'],
                    'hour_start': row['hour_start'].isoformat() if row['hour_start'] else None,
                    'avg_temp': float(row['avg_temp']) if row['avg_temp'] else 0,
                    'avg_humidity': float(row['avg_humidity']) if row['avg_humidity'] else 0,
                    'avg_wind_speed': float(row['avg_wind_speed']) if row['avg_wind_speed'] else 0,
                    'measurements_count': int(row['measurements_count']) if row['measurements_count'] else 0,
                    'min_temp': float(row['min_temp']) if row['min_temp'] else 0,
                    'max_temp': float(row['max_temp']) if row['max_temp'] else 0
                })
            
            return jsonify(data)
            
    finally:
        conn.close()

@app.route('/api/weather/daily', methods=['GET'])
@handle_db_errors
def get_daily_averages():
    """Récupérer les moyennes quotidiennes"""
    city = request.args.get('city')
    days = int(request.args.get('days', 30))  # Derniers 30 jours par défaut
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Connexion base de données impossible'}), 500
    
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            query = """
                SELECT 
                    city,
                    day_start,
                    avg_temp,
                    avg_humidity,
                    avg_wind_speed,
                    measurements_count,
                    min_temp,
                    max_temp
                FROM daily_averages 
                WHERE day_start >= NOW() - INTERVAL '%s days'
            """ % days
            
            if city:
                query += " AND LOWER(city) = LOWER(%s)"
                cursor.execute(query + " ORDER BY day_start DESC", (city,))
            else:
                cursor.execute(query + " ORDER BY day_start DESC")
            
            results = cursor.fetchall()
            
            data = []
            for row in results:
                data.append({
                    'city': row['city'],
                    'day_start': row['day_start'].isoformat() if row['day_start'] else None,
                    'avg_temp': float(row['avg_temp']) if row['avg_temp'] else 0,
                    'avg_humidity': float(row['avg_humidity']) if row['avg_humidity'] else 0,
                    'avg_wind_speed': float(row['avg_wind_speed']) if row['avg_wind_speed'] else 0,
                    'measurements_count': int(row['measurements_count']) if row['measurements_count'] else 0,
                    'min_temp': float(row['min_temp']) if row['min_temp'] else 0,
                    'max_temp': float(row['max_temp']) if row['max_temp'] else 0
                })
            
            return jsonify(data)
            
    finally:
        conn.close()

@app.route('/api/predictions', methods=['GET'])
@handle_db_errors
def get_predictions():
    """Générer des prédictions simples basées sur les données historiques"""
    city = request.args.get('city', 'Dakar')  # Ville par défaut
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Connexion base de données impossible'}), 500
    
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            # Récupérer les données des dernières 24h pour la prédiction
            cursor.execute("""
                SELECT 
                    EXTRACT(hour FROM datetime) as hour,
                    AVG(temp_celsius) as avg_temp
                FROM weather_data 
                WHERE city = %s 
                    AND datetime >= NOW() - INTERVAL '7 days'
                GROUP BY EXTRACT(hour FROM datetime)
                ORDER BY hour
            """, (city,))
            
            historical_data = cursor.fetchall()
            
            if len(historical_data) < 4:
                # Pas assez de données, retourner des prédictions simulées
                current_hour = datetime.now().hour
                predictions = []
                base_temp = 25.0  # Température de base
                
                for i in range(1, 5):  # 4 prochaines heures
                    future_hour = (current_hour + i) % 24
                    # Simulation simple avec variation sinusoïdale
                    predicted_temp = base_temp + 5 * np.sin(future_hour * np.pi / 12)
                    predictions.append({
                        'hour': i,
                        'predicted_temp': round(predicted_temp, 1),
                        'confidence': round(75 + np.random.random() * 20, 1),
                        'timestamp': (datetime.now() + timedelta(hours=i)).isoformat()
                    })
                
                return jsonify(predictions)
            
            # Prédiction simple avec régression linéaire
            hours = np.array([row['hour'] for row in historical_data]).reshape(-1, 1)
            temps = np.array([float(row['avg_temp']) for row in historical_data])
            
            model = LinearRegression()
            model.fit(hours, temps)
            
            current_hour = datetime.now().hour
            predictions = []
            
            for i in range(1, 5):  # 4 prochaines heures
                future_hour = (current_hour + i) % 24
                predicted_temp = model.predict([[future_hour]])[0]
                
                # Calculer la confiance basée sur la variance des données
                variance = np.var(temps)
                confidence = max(60, min(95, 90 - variance * 2))
                
                predictions.append({
                    'hour': i,
                    'predicted_temp': round(predicted_temp, 1),
                    'confidence': round(confidence, 1),
                    'timestamp': (datetime.now() + timedelta(hours=i)).isoformat()
                })
            
            return jsonify(predictions)
            
    finally:
        conn.close()

@app.route('/api/system/metrics', methods=['GET'])
@handle_db_errors
def get_system_metrics():
    """Récupérer les métriques système"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Connexion base de données impossible'}), 500
    
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            # Compter les données par période
            cursor.execute("""
                SELECT 
                    COUNT(*) as total_records,
                    COUNT(DISTINCT city) as active_cities,
                    MAX(datetime) as last_update
                FROM weather_data 
                WHERE datetime >= NOW() - INTERVAL '24 hours'
            """)
            stats = cursor.fetchone()
            
            # Calculer le taux de données par heure
            cursor.execute("""
                SELECT 
                    DATE_TRUNC('hour', datetime) as hour,
                    COUNT(*) as records_count
                FROM weather_data 
                WHERE datetime >= NOW() - INTERVAL '24 hours'
                GROUP BY DATE_TRUNC('hour', datetime)
                ORDER BY hour DESC
                LIMIT 24
            """)
            hourly_stats = cursor.fetchall()
            
            metrics = {
                'total_records_24h': int(stats['total_records']) if stats['total_records'] else 0,
                'active_cities': int(stats['active_cities']) if stats['active_cities'] else 0,
                'last_update': stats['last_update'].isoformat() if stats['last_update'] else None,
                'data_ingestion_rate': len(hourly_stats),
                'avg_records_per_hour': sum(row['records_count'] for row in hourly_stats) / max(len(hourly_stats), 1),
                'system_status': 'operational' if stats['total_records'] and stats['total_records'] > 0 else 'warning'
            }
            
            return jsonify(metrics)
            
    finally:
        conn.close()

@app.route('/api/logs', methods=['GET'])
def get_system_logs():
    """Simuler des logs système (à adapter selon votre système de logs)"""
    # Pour l'instant, retourner des logs simulés
    # Dans un vrai système, vous pourriez lire les logs Kafka/Spark depuis des fichiers ou une base
    
    logs = [
        {
            'timestamp': datetime.now().isoformat(),
            'level': 'info',
            'message': 'Données météo traitées avec succès',
            'source': 'Spark Streaming'
        },
        {
            'timestamp': (datetime.now() - timedelta(minutes=1)).isoformat(),
            'level': 'success',
            'message': 'Connexion Kafka établie',
            'source': 'Weather Producer'
        },
        {
            'timestamp': (datetime.now() - timedelta(minutes=2)).isoformat(),
            'level': 'info',
            'message': 'Sauvegarde en base réussie',
            'source': 'Database'
        }
    ]
    
    return jsonify(logs)

@app.route('/api/cities', methods=['GET'])
@handle_db_errors
def get_cities():
    """Récupérer la liste des villes disponibles"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Connexion base de données impossible'}), 500
    
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("""
                SELECT DISTINCT city 
                FROM weather_data 
                WHERE datetime >= NOW() - INTERVAL '7 days'
                ORDER BY city
            """)
            
            cities = [row['city'] for row in cursor.fetchall()]
            return jsonify(cities)
            
    finally:
        conn.close()

if __name__ == '__main__':
    logger.info("🚀 Démarrage de l'API météo...")
    logger.info(f"📊 Configuration DB: {DB_CONFIG['host']}:{DB_CONFIG['port']}/{DB_CONFIG['database']}")
    
    # Test de connexion au démarrage
    conn = get_db_connection()
    if conn:
        logger.info("✅ Connexion base de données OK")
        conn.close()
    else:
        logger.error("❌ Impossible de se connecter à la base de données")
    
    app.run(host='0.0.0.0', port=8000, debug=True)
