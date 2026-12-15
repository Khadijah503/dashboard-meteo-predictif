# Dashboard météo prédictif

Dashboard de suivi météo en temps réel, avec une prévision de la température sur les heures suivantes et une supervision du système qui collecte les données.

## Aperçu

![Dashboard : supervision de la collecte et conditions actuelles par ville.](docs/captures/1-dashboard.jpg)
*Dashboard : supervision de la collecte et conditions actuelles par ville.*

![Évolution des températures et conditions actuelles (mode démonstration).](docs/captures/2-temps-reel.jpg)
*Évolution des températures et conditions actuelles (mode démonstration).*

Plus de détails sur le [portfolio](https://khadijah503.github.io/#/projet/meteo).

## Fonctionnalités

- **Conditions actuelles** par ville : température, humidité, vent, pression, nébulosité.
- **Moyennes horaires et journalières**, données brutes consultables.
- **Prévision de la température** à partir de l'historique récent (régression linéaire).
- **Monitoring du système** et journaux en temps réel de la collecte.

## Architecture

```
API météo ──► collecte ──► TimescaleDB (PostgreSQL) ──► API Flask ──► Dashboard React
```

| Route de l'API | Rôle |
|---|---|
| `GET /api/weather/current` | dernières mesures par ville |
| `GET /api/weather/hourly` · `/daily` | moyennes horaires et journalières |
| `GET /api/predictions` | prévision de température |
| `GET /api/system/metrics` · `/api/logs` | supervision du pipeline |

## Lancer en local

```bash
# base TimescaleDB (PostgreSQL) déjà lancée, puis création des tables
psql -f backend/setup_database.sql

# API Flask
cd backend
docker compose -f docker-compose.api.yml up -d   # ou : pip install -r requirements.txt && python app.py

# dashboard
cd .. && npm install && npm run dev
```

Les identifiants de la base se donnent par variables d'environnement (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`).

**Stack** : Python, Flask, scikit-learn, PostgreSQL / TimescaleDB, Docker, React, TypeScript, Recharts.

Projet réalisé par Khadidiatou Diome.
