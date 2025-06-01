
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Database, RefreshCw } from 'lucide-react';
import { Button } from "@/components/ui/button";

interface RawDataEntry {
  id: string;
  timestamp: string;
  city: string;
  temp_celsius: number;
  humidity_pct: number;
  wind_speed_ms: number;
  pressure: number;
  weather_description: string;
  source: string;
}

interface RawDataTableProps {
  data: any[] | null;
  onRefresh?: () => void;
}

export const RawDataTable = ({ data, onRefresh }: RawDataTableProps) => {
  // Transformer les données actuelles en format "brut"
  const rawData: RawDataEntry[] = data ? data.slice(0, 20).map((item, index) => ({
    id: `${item.city}-${index}`,
    timestamp: item.datetime || new Date().toISOString(),
    city: item.city,
    temp_celsius: item.temp_celsius,
    humidity_pct: item.humidity_pct,
    wind_speed_ms: item.wind_speed_ms,
    pressure: item.pressure,
    weather_description: item.weather_description,
    source: 'Weather API'
  })) : [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            <CardTitle>Données Brutes</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{rawData.length} entrées</Badge>
            {onRefresh && (
              <Button variant="outline" size="sm" onClick={onRefresh}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-2">
            {rawData.map((entry) => (
              <div 
                key={entry.id}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div>
                  <p className="text-xs text-muted-foreground">Timestamp</p>
                  <p className="text-sm font-mono">
                    {new Date(entry.timestamp).toLocaleString('fr-FR')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ville</p>
                  <p className="text-sm font-medium">{entry.city}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Température</p>
                  <p className="text-sm">{entry.temp_celsius.toFixed(1)}°C</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Humidité</p>
                  <p className="text-sm">{entry.humidity_pct.toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Vent</p>
                  <p className="text-sm">{entry.wind_speed_ms.toFixed(1)} m/s</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pression</p>
                  <p className="text-sm">{entry.pressure.toFixed(1)} hPa</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs text-muted-foreground">Description</p>
                  <p className="text-sm">{entry.weather_description}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Source</p>
                  <Badge variant="outline" className="text-xs">{entry.source}</Badge>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
