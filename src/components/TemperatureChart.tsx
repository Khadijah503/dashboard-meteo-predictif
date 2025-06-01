
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";

interface WeatherData {
  city: string;
  temp_celsius: number;
  humidity_pct: number;
  wind_speed_ms: number;
  datetime: string;
}

interface TemperatureChartProps {
  data: WeatherData[] | null;
}

export const TemperatureChart = ({ data }: TemperatureChartProps) => {
  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Évolution des Températures</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  // Préparer les données pour le graphique (dernières 24h)
  const chartData = data
    .slice(-24) // Prendre les 24 dernières mesures
    .map((item, index) => ({
      time: new Date(item.datetime).toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      temperature: item.temp_celsius,
      humidity: item.humidity_pct,
      city: item.city
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Évolution des Températures</CardTitle>
        <p className="text-sm text-gray-600">Dernières 24 mesures</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#666"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              stroke="#666"
              fontSize={12}
              domain={['dataMin - 2', 'dataMax + 2']}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #ccc',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value: number, name: string) => [
                `${value.toFixed(1)}${name === 'temperature' ? '°C' : '%'}`,
                name === 'temperature' ? 'Température' : 'Humidité'
              ]}
              labelFormatter={(label) => `Heure: ${label}`}
            />
            <Line 
              type="monotone" 
              dataKey="temperature" 
              stroke="#f97316" 
              strokeWidth={3}
              dot={{ fill: '#f97316', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#f97316', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="humidity" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
              strokeDasharray="5 5"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
