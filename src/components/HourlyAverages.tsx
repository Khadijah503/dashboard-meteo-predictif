
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";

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

interface HourlyAveragesProps {
  data: HourlyData[] | null;
  isLoading: boolean;
  selectedCity: string;
}

export const HourlyAverages = ({ data, isLoading, selectedCity }: HourlyAveragesProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-gray-500">
            {selectedCity === "all" ? "Aucune donnée horaire disponible" : `Aucune donnée horaire pour ${selectedCity}`}
          </p>
        </CardContent>
      </Card>
    );
  }

  // Préparer les données pour les graphiques (dernières 24h)
  const chartData = data
    .slice(-24)
    .map(item => ({
      hour: new Date(item.hour_start).toLocaleTimeString('fr-FR', { 
        hour: '2-digit',
        minute: '2-digit'
      }),
      avgTemp: item.avg_temp,
      minTemp: item.min_temp,
      maxTemp: item.max_temp,
      humidity: item.avg_humidity,
      windSpeed: item.avg_wind_speed,
      count: item.measurements_count,
      city: item.city
    }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Graphique des températures moyennes */}
      <Card>
        <CardHeader>
          <CardTitle>Températures Moyennes par Heure</CardTitle>
          <p className="text-sm text-gray-600">
            {selectedCity === "all" ? "Toutes les villes - Dernières 24 heures" : `${selectedCity} - Dernières 24 heures`}
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="hour" 
                stroke="#666"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value: number, name: string) => {
                  const labels = {
                    avgTemp: 'Température moyenne',
                    minTemp: 'Température min',
                    maxTemp: 'Température max'
                  };
                  return [`${value.toFixed(1)}°C`, labels[name as keyof typeof labels] || name];
                }}
              />
              <Bar dataKey="avgTemp" fill="#f97316" radius={[4, 4, 0, 0]} />
              <Bar dataKey="minTemp" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.6} />
              <Bar dataKey="maxTemp" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.6} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Tableau des statistiques */}
      <Card>
        <CardHeader>
          <CardTitle>Statistiques Détaillées</CardTitle>
          <p className="text-sm text-gray-600">Moyennes des dernières heures</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-64 overflow-y-auto">
            {chartData.slice(-10).map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{item.hour}</p>
                  <p className="text-xs text-gray-600">{item.city}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">
                    <span className="font-medium">{item.avgTemp.toFixed(1)}°C</span>
                    <span className="text-gray-500 ml-2">
                      ({item.minTemp.toFixed(1)}° - {item.maxTemp.toFixed(1)}°)
                    </span>
                  </p>
                  <p className="text-xs text-gray-600">
                    {item.humidity.toFixed(1)}% • {item.windSpeed.toFixed(1)}m/s • {item.count} mesures
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
