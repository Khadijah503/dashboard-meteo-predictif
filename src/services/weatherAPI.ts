
// Service API pour la récupération des données météo depuis votre backend

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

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
    console.log(`🔄 Appel API: ${API_BASE_URL}${endpoint}`);
    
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
      console.log(`✅ Données reçues pour ${endpoint}:`, data.length || 'N/A', 'enregistrements');
      return data;
    } catch (error) {
      console.error(`❌ Erreur API ${endpoint}:`, error);
      
      // Fallback vers des données simulées si l'API n'est pas disponible
      console.log(`🔄 Utilisation des données simulées pour ${endpoint}`);
      return this.generateMockData<T>(endpoint);
    }
  }

  private generateMockData<T>(endpoint: string): T {
    const now = new Date();
    
    if (endpoint.includes('/weather/current')) {
      // Données météo actuelles simulées
      const cities = ['Dakar', 'Saint-Louis', 'Tambacounda', 'Ziguinchor', 'Matam', 'Kaolack'];
      return cities.map(city => ({
        city,
        temp_celsius: 22 + Math.random() * 15, // 22-37°C (climat Sénégal)
        humidity_pct: 50 + Math.random() * 30, // 50-80%
        wind_speed_ms: Math.random() * 8, // 0-8 m/s
        pressure: 1010 + Math.random() * 20, // 1010-1030 hPa
        datetime: new Date(now.getTime() - Math.random() * 3600000).toISOString(),
        weather_description: ['Ensoleillé', 'Partiellement nuageux', 'Nuageux', 'Venteux'][Math.floor(Math.random() * 4)]
      })) as T;
    }

    if (endpoint.includes('/weather/hourly')) {
      // Moyennes horaires simulées
      const data = [];
      for (let i = 0; i < 24; i++) {
        const hourStart = new Date(now.getTime() - i * 3600000);
        data.push({
          city: 'Dakar',
          hour_start: hourStart.toISOString(),
          avg_temp: 25 + Math.random() * 8,
          avg_humidity: 60 + Math.random() * 20,
          avg_wind_speed: Math.random() * 6,
          measurements_count: Math.floor(Math.random() * 10) + 1,
          min_temp: 22 + Math.random() * 3,
          max_temp: 28 + Math.random() * 8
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
          city: 'Dakar',
          day_start: dayStart.toISOString(),
          avg_temp: 26 + Math.random() * 6,
          avg_humidity: 65 + Math.random() * 15,
          avg_wind_speed: Math.random() * 5,
          measurements_count: Math.floor(Math.random() * 100) + 50,
          min_temp: 20 + Math.random() * 4,
          max_temp: 30 + Math.random() * 8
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
          predicted_temp: 26 + Math.random() * 6,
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

  async getSystemMetrics(): Promise<any> {
    return this.request<any>('/system/metrics');
  }

  async getLogs(): Promise<any[]> {
    return this.request<any[]>('/logs');
  }

  async getCities(): Promise<string[]> {
    return this.request<string[]>('/cities');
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
