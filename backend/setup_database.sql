
-- Script de création des tables pour TimescaleDB
-- Exécuter après avoir démarré le conteneur TimescaleDB

-- Créer l'extension TimescaleDB si pas déjà fait
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Table des données météo brutes
CREATE TABLE IF NOT EXISTS weather_data (
    id SERIAL PRIMARY KEY,
    city VARCHAR(100) NOT NULL,
    datetime TIMESTAMPTZ NOT NULL,
    temp_celsius DECIMAL(5,2),
    humidity_pct DECIMAL(5,2),
    wind_speed_ms DECIMAL(5,2),
    pressure DECIMAL(7,2),
    clouds INTEGER,
    weather_main VARCHAR(50),
    weather_description VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Convertir en hypertable TimescaleDB pour optimiser les séries temporelles
SELECT create_hypertable('weather_data', 'datetime', if_not_exists => TRUE);

-- Table des moyennes horaires
CREATE TABLE IF NOT EXISTS hourly_averages (
    id SERIAL PRIMARY KEY,
    city VARCHAR(100) NOT NULL,
    hour_start TIMESTAMPTZ NOT NULL,
    hour_end TIMESTAMPTZ,
    avg_temp DECIMAL(5,2),
    avg_humidity DECIMAL(5,2),
    avg_wind_speed DECIMAL(5,2),
    avg_pressure DECIMAL(7,2),
    measurements_count INTEGER,
    min_temp DECIMAL(5,2),
    max_temp DECIMAL(5,2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

SELECT create_hypertable('hourly_averages', 'hour_start', if_not_exists => TRUE);

-- Table des moyennes quotidiennes
CREATE TABLE IF NOT EXISTS daily_averages (
    id SERIAL PRIMARY KEY,
    city VARCHAR(100) NOT NULL,
    day_start TIMESTAMPTZ NOT NULL,
    day_end TIMESTAMPTZ,
    avg_temp DECIMAL(5,2),
    avg_humidity DECIMAL(5,2),
    avg_wind_speed DECIMAL(5,2),
    measurements_count INTEGER,
    min_temp DECIMAL(5,2),
    max_temp DECIMAL(5,2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

SELECT create_hypertable('daily_averages', 'day_start', if_not_exists => TRUE);

-- Index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_weather_data_city_datetime ON weather_data (city, datetime DESC);
CREATE INDEX IF NOT EXISTS idx_hourly_city_hour ON hourly_averages (city, hour_start DESC);
CREATE INDEX IF NOT EXISTS idx_daily_city_day ON daily_averages (city, day_start DESC);

-- Politique de rétention automatique (optionnel)
-- Garder les données brutes pendant 3 mois
SELECT add_retention_policy('weather_data', INTERVAL '3 months', if_not_exists => TRUE);

-- Garder les moyennes horaires pendant 1 an
SELECT add_retention_policy('hourly_averages', INTERVAL '1 year', if_not_exists => TRUE);

-- Garder les moyennes quotidiennes pendant 5 ans
SELECT add_retention_policy('daily_averages', INTERVAL '5 years', if_not_exists => TRUE);

-- Vues pour faciliter les requêtes
CREATE OR REPLACE VIEW latest_weather AS
SELECT DISTINCT ON (city) 
    city, datetime, temp_celsius, humidity_pct, wind_speed_ms, 
    pressure, weather_description
FROM weather_data 
ORDER BY city, datetime DESC;

CREATE OR REPLACE VIEW weather_summary AS
SELECT 
    city,
    COUNT(*) as total_records,
    AVG(temp_celsius) as avg_temp,
    MIN(temp_celsius) as min_temp,
    MAX(temp_celsius) as max_temp,
    MIN(datetime) as first_record,
    MAX(datetime) as last_record
FROM weather_data 
GROUP BY city;

-- Insérer quelques données de test si la table est vide
INSERT INTO weather_data (city, datetime, temp_celsius, humidity_pct, wind_speed_ms, pressure, weather_description)
SELECT 
    'Dakar',
    NOW() - INTERVAL '1 hour' * generate_series(1, 24),
    20 + random() * 15,
    40 + random() * 40,
    random() * 10,
    1000 + random() * 50,
    'Test data'
WHERE NOT EXISTS (SELECT 1 FROM weather_data LIMIT 1);

-- Afficher les statistiques
SELECT 'weather_data' as table_name, COUNT(*) as records FROM weather_data
UNION ALL
SELECT 'hourly_averages', COUNT(*) FROM hourly_averages
UNION ALL
SELECT 'daily_averages', COUNT(*) FROM daily_averages;
