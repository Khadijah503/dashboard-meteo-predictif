
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal, AlertTriangle, Info, CheckCircle } from 'lucide-react';

interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  source?: string;
}

export const RealTimeLogs = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // Simulation des logs en temps réel
  useEffect(() => {
    const generateMockLog = (): LogEntry => {
      const levels: Array<'info' | 'warn' | 'error' | 'success'> = ['info', 'warn', 'error', 'success'];
      const sources = ['Kafka Consumer', 'Spark Streaming', 'Weather API', 'Database'];
      const messages = [
        'Nouveau message météo reçu',
        'Traitement des données en cours',
        'Sauvegarde en base de données',
        'Calcul des moyennes horaires',
        'Connexion API météo établie',
        'Prédiction générée avec succès',
        'Alerte: Données manquantes détectées',
        'Système de monitoring actif'
      ];

      return {
        timestamp: new Date().toISOString(),
        level: levels[Math.floor(Math.random() * levels.length)],
        message: messages[Math.floor(Math.random() * messages.length)],
        source: sources[Math.floor(Math.random() * sources.length)]
      };
    };

    const interval = setInterval(() => {
      const newLog = generateMockLog();
      setLogs(prev => [newLog, ...prev.slice(0, 49)]); // Garder seulement les 50 derniers logs
    }, 2000);

    setIsConnected(true);

    return () => {
      clearInterval(interval);
      setIsConnected(false);
    };
  }, []);

  const getLogIcon = (level: string) => {
    switch (level) {
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'warn': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const getLogBadgeVariant = (level: string) => {
    switch (level) {
      case 'error': return 'destructive';
      case 'warn': return 'secondary';
      case 'success': return 'default';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            <CardTitle>Logs Temps Réel</CardTitle>
          </div>
          <Badge variant={isConnected ? 'default' : 'destructive'}>
            {isConnected ? 'Connecté' : 'Déconnecté'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-2">
            {logs.map((log, index) => (
              <div 
                key={index} 
                className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                {getLogIcon(log.level)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={getLogBadgeVariant(log.level)} className="text-xs">
                      {log.level.toUpperCase()}
                    </Badge>
                    {log.source && (
                      <span className="text-xs text-muted-foreground">{log.source}</span>
                    )}
                    <span className="text-xs text-muted-foreground ml-auto">
                      {new Date(log.timestamp).toLocaleTimeString('fr-FR')}
                    </span>
                  </div>
                  <p className="text-sm">{log.message}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
