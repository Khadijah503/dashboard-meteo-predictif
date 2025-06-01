
#!/bin/bash

# Script de démarrage de l'API météo

echo "🚀 Démarrage de l'API météo..."

# Vérifier si Python est installé
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 n'est pas installé"
    exit 1
fi

# Vérifier si pip est installé
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 n'est pas installé"
    exit 1
fi

# Installer les dépendances
echo "📦 Installation des dépendances..."
pip3 install -r requirements.txt

# Variables d'environnement (optionnel)
export DB_HOST=${DB_HOST:-localhost}
export DB_PORT=${DB_PORT:-5432}
export DB_NAME=${DB_NAME:-weatherdb}
export DB_USER=${DB_USER:-admin}
export DB_PASSWORD=${DB_PASSWORD:-admin123}

echo "🔧 Configuration:"
echo "   - Base de données: $DB_HOST:$DB_PORT/$DB_NAME"
echo "   - Utilisateur: $DB_USER"

# Tester la connexion à la base
echo "🔍 Test de connexion à la base de données..."
python3 -c "
import psycopg2
try:
    conn = psycopg2.connect(host='$DB_HOST', port='$DB_PORT', database='$DB_NAME', user='$DB_USER', password='$DB_PASSWORD')
    print('✅ Connexion base de données OK')
    conn.close()
except Exception as e:
    print(f'❌ Erreur connexion base: {e}')
    exit(1)
"

# Démarrer l'API
echo "🌐 Démarrage de l'API sur http://localhost:8000"
echo "📊 Dashboard: http://localhost:8000/api/health"
echo "💡 Arrêt: Ctrl+C"
echo ""

python3 app.py
