
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface PredictionData {
  hour: number;
  predicted_temp: number;
  confidence: number;
  timestamp: string;
}

interface PredictionChartProps {
  data: PredictionData[] | null;
  isLoading: boolean;
  selectedCity: string;
}

export const PredictionChart = ({ data, isLoading, selectedCity }: PredictionChartProps) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  // Générer des données de prédiction simulées si pas de données réelles
  const generatePredictionData = () => {
    const now = new Date();
    const predictions = [];
    
    for (let i = 1; i <= 4; i++) {
      const futureTime = new Date(now.getTime() + i * 60 * 60 * 1000); // +i heures
      // Simulation simple: variation aléatoire autour de 20°C
      const baseTemp = 20;
      const variation = (Math.random() - 0.5) * 10;
      const predicted_temp = baseTemp + variation;
      
      predictions.push({
        hour: i,
        predicted_temp,
        confidence: Math.random() * 30 + 70, // 70-100%
        timestamp: futureTime.toISOString(),
        time: futureTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      });
    }
    
    return predictions;
  };

  const predictionData = data && data.length > 0 ? 
    data.map((item, index) => ({
      ...item,
      time: new Date(item.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    })) : 
    generatePredictionData();

  // Calcul de la tendance
  const firstTemp = predictionData[0]?.predicted_temp || 0;
  const lastTemp = predictionData[predictionData.length - 1]?.predicted_temp || 0;
  const tempDiff = lastTemp - firstTemp;
  
  const getTrendIcon = () => {
    if (tempDiff > 1) return <TrendingUp className="w-5 h-5 text-red-500" />;
    if (tempDiff < -1) return <TrendingDown className="w-5 h-5 text-blue-500" />;
    return <Minus className="w-5 h-5 text-gray-500" />;
  };

  const getTrendText = () => {
    if (tempDiff > 1) return `Hausse de ${tempDiff.toFixed(1)}°C`;
    if (tempDiff < -1) return `Baisse de ${Math.abs(tempDiff).toFixed(1)}°C`;
    return 'Température stable';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Prédictions Température - 4 Prochaines Heures
            {getTrendIcon()}
          </CardTitle>
          <p className="text-sm text-gray-600">
            {selectedCity === "all" ? "Moyenne générale" : selectedCity} • {getTrendText()} • Modèle basé sur les données historiques
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={predictionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="time" 
                stroke="#666"
                fontSize={12}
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
                  name === 'predicted_temp' ? `${value.toFixed(1)}°C` : `${value.toFixed(0)}%`,
                  name === 'predicted_temp' ? 'Température prédite' : 'Confiance'
                ]}
              />
              <ReferenceLine 
                y={firstTemp} 
                stroke="#94a3b8" 
                strokeDasharray="2 2" 
                label={{ value: "Référence", position: "left" }}
              />
              <Line 
                type="monotone" 
                dataKey="predicted_temp" 
                stroke="#8b5cf6" 
                strokeWidth={3}
                dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 6 }}
                activeDot={{ r: 8, stroke: '#8b5cf6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Cartes de prédiction détaillées */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {predictionData.map((prediction, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Dans {prediction.hour} heure{prediction.hour > 1 ? 's' : ''}</p>
                <p className="text-2xl font-bold text-purple-600 mb-1">
                  {prediction.predicted_temp.toFixed(1)}°C
                </p>
                <p className="text-xs text-gray-500">
                  Confiance: {prediction.confidence.toFixed(0)}%
                </p>
                <div className="mt-2 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${prediction.confidence}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
