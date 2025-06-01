
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Thermometer, Droplets, Wind, Gauge } from 'lucide-react';

interface WeatherData {
  city: string;
  temp_celsius: number;
  humidity_pct: number;
  wind_speed_ms: number;
  pressure: number;
  datetime: string;
}

interface WeatherMetricsProps {
  data: WeatherData[] | null;
  isLoading: boolean;
}

export const WeatherMetrics = ({ data, isLoading }: WeatherMetricsProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <p className="text-gray-500">Aucune donnée disponible</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculer les moyennes des métriques
  const avgTemp = data.reduce((sum, d) => sum + (d.temp_celsius || 0), 0) / data.length;
  const avgHumidity = data.reduce((sum, d) => sum + (d.humidity_pct || 0), 0) / data.length;
  const avgWindSpeed = data.reduce((sum, d) => sum + (d.wind_speed_ms || 0), 0) / data.length;
  const avgPressure = data.reduce((sum, d) => sum + (d.pressure || 0), 0) / data.length;

  const metrics = [
    {
      title: "Température Moyenne",
      value: `${avgTemp.toFixed(1)}°C`,
      icon: Thermometer,
      description: `${data.length} stations`,
      color: "text-orange-600",
      bgColor: "bg-orange-100"
    },
    {
      title: "Humidité Moyenne",
      value: `${avgHumidity.toFixed(1)}%`,
      icon: Droplets,
      description: "Humidité relative",
      color: "text-blue-600",
      bgColor: "bg-blue-100"
    },
    {
      title: "Vitesse du Vent",
      value: `${avgWindSpeed.toFixed(1)} m/s`,
      icon: Wind,
      description: "Moyenne générale",
      color: "text-green-600",
      bgColor: "bg-green-100"
    },
    {
      title: "Pression",
      value: `${avgPressure.toFixed(0)} hPa`,
      icon: Gauge,
      description: "Pression atmosphérique",
      color: "text-purple-600",
      bgColor: "bg-purple-100"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => {
        const Icon = metric.icon;
        return (
          <Card key={index} className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {metric.title}
              </CardTitle>
              <div className={`p-2 rounded-full ${metric.bgColor}`}>
                <Icon className={`h-4 w-4 ${metric.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {metric.value}
              </div>
              <p className="text-xs text-gray-500">
                {metric.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
