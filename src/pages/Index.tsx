
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Cloud, Thermometer, Droplets, Wind, AlertTriangle, CheckCircle, Terminal, Database, Activity } from 'lucide-react';
import { WeatherMetrics } from '@/components/WeatherMetrics';
import { TemperatureChart } from '@/components/TemperatureChart';
import { HourlyAverages } from '@/components/HourlyAverages';
import { DailyAverages } from '@/components/DailyAverages';
import { PredictionChart } from '@/components/PredictionChart';
import { CitySelector } from '@/components/CitySelector';
import { RealTimeLogs } from '@/components/RealTimeLogs';
import { RawDataTable } from '@/components/RawDataTable';
import { SystemMonitoring } from '@/components/SystemMonitoring';
import { useWeatherData } from '@/hooks/useWeatherData';

const Index = () => {
  const { 
    currentData, 
    hourlyData, 
    dailyData, 
    predictions,
    lastUpdate, 
    isLoading, 
    error,
    connectionStatus,
    refetch
  } = useWeatherData();

  const [selectedCity, setSelectedCity] = useState<string>("all");

  // Filtrer les données selon la ville sélectionnée
  const filterDataByCity = (data: any[] | null) => {
    if (!data || selectedCity === "all") return data;
    return data.filter(item => item.city === selectedCity);
  };

  const filteredCurrentData = filterDataByCity(currentData);
  const filteredHourlyData = filterDataByCity(hourlyData);
  const filteredDailyData = filterDataByCity(dailyData);

  const isDataStale = lastUpdate && (Date.now() - lastUpdate) > 15 * 60 * 1000; // 15 minutes

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Dashboard Météo
              </h1>
              <p className="text-gray-600 mt-2">Surveillance en temps réel et prédictions</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant={connectionStatus === 'connected' ? 'default' : 'destructive'}>
                {connectionStatus === 'connected' ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Connecté
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Déconnecté
                  </>
                )}
              </Badge>
              {lastUpdate && (
                <div className="text-sm text-gray-500">
                  Dernière mise à jour: {new Date(lastUpdate).toLocaleTimeString('fr-FR')}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sélecteur de ville */}
        <CitySelector 
          data={currentData} 
          selectedCity={selectedCity} 
          onCityChange={setSelectedCity} 
        />

        {/* Alertes */}
        {(error || isDataStale) && (
          <Alert className="mb-6 border-orange-200 bg-orange-50">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              {error ? `Erreur de connexion: ${error}` : 
               isDataStale ? 'Attention: Les données n\'ont pas été mises à jour depuis plus de 15 minutes' : ''}
            </AlertDescription>
          </Alert>
        )}

        {/* Monitoring système */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Monitoring Système</h2>
          <SystemMonitoring />
        </div>

        {/* Métriques principales */}
        <WeatherMetrics data={filteredCurrentData} isLoading={isLoading} />

        {/* Onglets principaux */}
        <Tabs defaultValue="realtime" className="mt-8">
          <TabsList className="grid w-full grid-cols-6 mb-6">
            <TabsTrigger value="realtime" className="flex items-center gap-2">
              <Cloud className="w-4 h-4" />
              Temps Réel
            </TabsTrigger>
            <TabsTrigger value="hourly" className="flex items-center gap-2">
              <Thermometer className="w-4 h-4" />
              Moyennes Horaires
            </TabsTrigger>
            <TabsTrigger value="daily" className="flex items-center gap-2">
              <Droplets className="w-4 h-4" />
              Moyennes Quotidiennes
            </TabsTrigger>
            <TabsTrigger value="predictions" className="flex items-center gap-2">
              <Wind className="w-4 h-4" />
              Prédictions
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              Logs
            </TabsTrigger>
            <TabsTrigger value="rawdata" className="flex items-center gap-2">
              <Database className="w-4 h-4" />
              Données Brutes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="realtime">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TemperatureChart data={filteredCurrentData} />
              <Card>
                <CardHeader>
                  <CardTitle>Conditions Actuelles</CardTitle>
                  <CardDescription>
                    {selectedCity === "all" ? "Toutes les villes" : `Ville: ${selectedCity}`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {filteredCurrentData && filteredCurrentData.length > 0 ? (
                    <div className="space-y-4">
                      {filteredCurrentData.slice(0, 5).map((reading, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{reading.city}</p>
                            <p className="text-sm text-gray-600">{reading.weather_description}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">{reading.temp_celsius?.toFixed(1)}°C</p>
                            <p className="text-sm text-gray-600">{reading.humidity_pct}% humidité</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">
                      {selectedCity === "all" ? "Aucune donnée disponible" : `Aucune donnée pour ${selectedCity}`}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="hourly">
            <HourlyAverages data={filteredHourlyData} isLoading={isLoading} selectedCity={selectedCity} />
          </TabsContent>

          <TabsContent value="daily">
            <DailyAverages data={filteredDailyData} isLoading={isLoading} selectedCity={selectedCity} />
          </TabsContent>

          <TabsContent value="predictions">
            <PredictionChart data={predictions} isLoading={isLoading} selectedCity={selectedCity} />
          </TabsContent>

          <TabsContent value="logs">
            <RealTimeLogs />
          </TabsContent>

          <TabsContent value="rawdata">
            <RawDataTable data={filteredCurrentData} onRefresh={refetch} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
