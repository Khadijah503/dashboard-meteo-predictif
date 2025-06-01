// Service API pour la récupération des données météo
// Pour connecter votre vraie API, modifiez l'URL ci-dessous ou utilisez VITE_API_URL dans vos variables d'environnement

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://votre-serveur-api:8000/api';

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

class WeatherAPI {
  private async request<T>(endpoint: string): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`❌ Erreur API ${endpoint}:`, error);
      
      // Si l'API n'est pas disponible, retourner des données simulées
      return this.generateMockData<T>(endpoint);
    }
  }

  private generateMockData<T>(endpoint: string): T {
    const now = new Date();
    
    if (endpoint.includes('/weather/current')) {
      // Données météo actuelles simulées
      const cities = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nice'];
      return cities.map(city => ({
        city,
        temp_celsius: 15 + Math.random() * 20, // 15-35°C
        humidity_pct: 40 + Math.random() * 40, // 40-80%
        wind_speed_ms: Math.random() * 15, // 0-15 m/s
        pressure: 1000 + Math.random() * 50, // 1000-1050 hPa
        datetime: new Date(now.getTime() - Math.random() * 3600000).toISOString(), // Dernière heure
        weather_description: ['Ensoleillé', 'Nuageux', 'Partiellement nuageux', 'Pluvieux'][Math.floor(Math.random() * 4)]
      })) as T;
    }

    if (endpoint.includes('/weather/hourly')) {
      // Moyennes horaires simulées
      const data = [];
      for (let i = 0; i < 24; i++) {
        const hourStart = new Date(now.getTime() - i * 3600000);
        data.push({
          city: 'Paris',
          hour_start: hourStart.toISOString(),
          avg_temp: 18 + Math.random() * 10,
          avg_humidity: 50 + Math.random() * 30,
          avg_wind_speed: Math.random() * 10,
          measurements_count: Math.floor(Math.random() * 10) + 1,
          min_temp: 15 + Math.random() * 5,
          max_temp: 20 + Math.random() * 10
        });
      }
      return data as T;
    }

    if (endpoint.includes('/weather/daily')) {
      // Moyennes quotidiennes simulées
      const data = [];
      for (let i = 0; i < 30; i++) {
        const dayStart = new Date(now.getTime() - i * 86400000);
        data.push({
          city: 'Paris',
          day_start: dayStart.toISOString(),
          avg_temp: 18 + Math.random() * 10,
          avg_humidity: 50 + Math.random() * 30,
          avg_wind_speed: Math.random() * 10,
          measurements_count: Math.floor(Math.random() * 100) + 20,
          min_temp: 10 + Math.random() * 5,
          max_temp: 25 + Math.random() * 10
        });
      }
      return data as T;
    }

    if (endpoint.includes('/predictions')) {
      // Prédictions simulées
      const data = [];
      for (let i = 1; i <= 4; i++) {
        const futureTime = new Date(now.getTime() + i * 3600000);
        data.push({
          hour: i,
          predicted_temp: 20 + Math.random() * 10,
          confidence: 75 + Math.random() * 20,
          timestamp: futureTime.toISOString()
        });
      }
      return data as T;
    }

    return [] as T;
  }

  async getCurrentWeather(): Promise<WeatherData[]> {
    return this.request<WeatherData[]>('/weather/current');
  }

  async getHourlyAverages(): Promise<HourlyData[]> {
    return this.request<HourlyData[]>('/weather/hourly');
  }

  async getDailyAverages(): Promise<DailyData[]> {
    return this.request<DailyData[]>('/weather/daily');
  }

  async getPredictions(): Promise<PredictionData[]> {
    return this.request<PredictionData[]>('/predictions');
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

export const weatherAPI = new WeatherAPI();
