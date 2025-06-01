
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";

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

interface DailyAveragesProps {
  data: DailyData[] | null;
  isLoading: boolean;
  selectedCity: string;
}

export const DailyAverages = ({ data, isLoading, selectedCity }: DailyAveragesProps) => {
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
            {selectedCity === "all" ? "Aucune donnée quotidienne disponible" : `Aucune donnée quotidienne pour ${selectedCity}`}
          </p>
        </CardContent>
      </Card>
    );
  }

  // Préparer les données pour les graphiques (derniers 30 jours)
  const chartData = data
    .slice(-30)
    .map(item => ({
      date: new Date(item.day_start).toLocaleDateString('fr-FR', { 
        day: '2-digit',
        month: '2-digit'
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
    <div className="space-y-6">
      {/* Graphique des tendances */}
      <Card>
        <CardHeader>
          <CardTitle>Tendances Quotidiennes</CardTitle>
          <p className="text-sm text-gray-600">
            {selectedCity === "all" ? "Toutes les villes - 30 derniers jours" : `${selectedCity} - 30 derniers jours`}
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                stroke="#666"
                fontSize={12}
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
                    maxTemp: 'Température max',
                    humidity: 'Humidité moyenne'
                  };
                  const unit = name === 'humidity' ? '%' : '°C';
                  return [`${value.toFixed(1)}${unit}`, labels[name as keyof typeof labels] || name];
                }}
              />
              <Area
                type="monotone"
                dataKey="maxTemp"
                stackId="1"
                stroke="#ef4444"
                fill="#ef4444"
                fillOpacity={0.2}
              />
              <Area
                type="monotone"
                dataKey="avgTemp"
                stackId="2"
                stroke="#f97316"
                fill="url(#tempGradient)"
              />
              <Area
                type="monotone"
                dataKey="minTemp"
                stackId="3"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Statistiques résumées */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {(() => {
          const avgOfAvg = chartData.reduce((sum, d) => sum + d.avgTemp, 0) / chartData.length;
          const maxTemp = Math.max(...chartData.map(d => d.maxTemp));
          const minTemp = Math.min(...chartData.map(d => d.minTemp));
          const avgHumidity = chartData.reduce((sum, d) => sum + d.humidity, 0) / chartData.length;

          return [
            { title: "Température Moyenne", value: `${avgOfAvg.toFixed(1)}°C`, color: "bg-orange-100 text-orange-800" },
            { title: "Maximum Absolu", value: `${maxTemp.toFixed(1)}°C`, color: "bg-red-100 text-red-800" },
            { title: "Minimum Absolu", value: `${minTemp.toFixed(1)}°C`, color: "bg-blue-100 text-blue-800" },
            { title: "Humidité Moyenne", value: `${avgHumidity.toFixed(1)}%`, color: "bg-green-100 text-green-800" }
          ].map((stat, idx) => (
            <Card key={idx}>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className={`text-xl font-bold px-3 py-1 rounded-full ${stat.color}`}>
                    {stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          ));
        })()}
      </div>
    </div>
  );
};
