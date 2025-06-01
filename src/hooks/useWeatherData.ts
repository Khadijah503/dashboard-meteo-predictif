
import { useState, useEffect, useCallback } from 'react';
import { weatherAPI } from '@/services/weatherAPI';

interface WeatherData {
  city: string;
  temp_celsius: number;
  humidity_pct: number;
  wind_speed_ms: number;
  pressure: number;
  datetime: string;
  weather_description: string;
}

interface HourlyData {
  city: string;
  hour_start: string;
  avg_temp: number;
  avg_humidity: number;
  avg_wind_speed: number;
  measurements_count: number;
  min_temp: number;
  max_temp: number;
}

interface DailyData {
  city: string;
  day_start: string;
  avg_temp: number;
  avg_humidity: number;
  avg_wind_speed: number;
  measurements_count: number;
  min_temp: number;
  max_temp: number;
}

interface PredictionData {
  hour: number;
  predicted_temp: number;
  confidence: number;
  timestamp: string;
}

export const useWeatherData = () => {
  const [currentData, setCurrentData] = useState<WeatherData[] | null>(null);
  const [hourlyData, setHourlyData] = useState<HourlyData[] | null>(null);
  const [dailyData, setDailyData] = useState<DailyData[] | null>(null);
  const [predictions, setPredictions] = useState<PredictionData[] | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected'>('disconnected');

  const fetchAllData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🔄 Récupération des données météo...');

      // Récupération parallèle de toutes les données
      const [current, hourly, daily, pred] = await Promise.allSettled([
        weatherAPI.getCurrentWeather(),
        weatherAPI.getHourlyAverages(),
        weatherAPI.getDailyAverages(),
        weatherAPI.getPredictions()
      ]);

      // Traitement des données actuelles
      if (current.status === 'fulfilled') {
        setCurrentData(current.value);
        console.log('✅ Données actuelles récupérées:', current.value.length, 'enregistrements');
      } else {
        console.error('❌ Erreur données actuelles:', current.reason);
      }

      // Traitement des moyennes horaires
      if (hourly.status === 'fulfilled') {
        setHourlyData(hourly.value);
        console.log('✅ Moyennes horaires récupérées:', hourly.value.length, 'enregistrements');
      } else {
        console.error('❌ Erreur moyennes horaires:', hourly.reason);
      }

      // Traitement des moyennes quotidiennes
      if (daily.status === 'fulfilled') {
        setDailyData(daily.value);
        console.log('✅ Moyennes quotidiennes récupérées:', daily.value.length, 'enregistrements');
      } else {
        console.error('❌ Erreur moyennes quotidiennes:', daily.reason);
      }

      // Traitement des prédictions
      if (pred.status === 'fulfilled') {
        setPredictions(pred.value);
        console.log('✅ Prédictions récupérées:', pred.value.length, 'enregistrements');
      } else {
        console.error('❌ Erreur prédictions:', pred.reason);
      }

      setLastUpdate(Date.now());
      setConnectionStatus('connected');

    } catch (err) {
      console.error('❌ Erreur générale:', err);
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
      setConnectionStatus('disconnected');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Récupération initiale des données
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Mise à jour automatique toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('🔄 Mise à jour automatique des données...');
      fetchAllData();
    }, 30000); // 30 secondes

    return () => clearInterval(interval);
  }, [fetchAllData]);

  // Vérification du statut de connexion toutes les 10 secondes
  useEffect(() => {
    const healthCheck = setInterval(async () => {
      try {
        const isHealthy = await weatherAPI.healthCheck();
        setConnectionStatus(isHealthy ? 'connected' : 'disconnected');
      } catch {
        setConnectionStatus('disconnected');
      }
    }, 10000); // 10 secondes

    return () => clearInterval(healthCheck);
  }, []);

  return {
    currentData,
    hourlyData,
    dailyData,
    predictions,
    lastUpdate,
    isLoading,
    error,
    connectionStatus,
    refetch: fetchAllData
  };
};
