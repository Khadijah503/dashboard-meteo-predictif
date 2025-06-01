
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Activity, Server, Zap, Database } from 'lucide-react';

interface SystemMetrics {
  kafka: {
    status: 'active' | 'inactive';
    messagesPerMinute: number;
    totalMessages: number;
  };
  spark: {
    status: 'active' | 'inactive';
    processedRecords: number;
    averageProcessingTime: number;
  };
  database: {
    status: 'active' | 'inactive';
    connections: number;
    responseTime: number;
  };
  api: {
    status: 'active' | 'inactive';
    requestsPerMinute: number;
    successRate: number;
  };
}

export const SystemMonitoring = () => {
  const [metrics, setMetrics] = useState<SystemMetrics>({
    kafka: {
      status: 'active',
      messagesPerMinute: 0,
      totalMessages: 0
    },
    spark: {
      status: 'active',
      processedRecords: 0,
      averageProcessingTime: 0
    },
    database: {
      status: 'active',
      connections: 0,
      responseTime: 0
    },
    api: {
      status: 'active',
      requestsPerMinute: 0,
      successRate: 0
    }
  });

  useEffect(() => {
    const updateMetrics = () => {
      setMetrics({
        kafka: {
          status: Math.random() > 0.1 ? 'active' : 'inactive',
          messagesPerMinute: Math.floor(Math.random() * 100) + 50,
          totalMessages: Math.floor(Math.random() * 10000) + 5000
        },
        spark: {
          status: Math.random() > 0.1 ? 'active' : 'inactive',
          processedRecords: Math.floor(Math.random() * 1000) + 500,
          averageProcessingTime: Math.random() * 500 + 100
        },
        database: {
          status: Math.random() > 0.05 ? 'active' : 'inactive',
          connections: Math.floor(Math.random() * 20) + 5,
          responseTime: Math.random() * 100 + 20
        },
        api: {
          status: Math.random() > 0.1 ? 'active' : 'inactive',
          requestsPerMinute: Math.floor(Math.random() * 50) + 10,
          successRate: Math.random() * 20 + 80
        }
      });
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = (status: 'active' | 'inactive') => (
    <Badge variant={status === 'active' ? 'default' : 'destructive'}>
      {status === 'active' ? 'Actif' : 'Inactif'}
    </Badge>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-500" />
              <CardTitle className="text-sm">Kafka</CardTitle>
            </div>
            {getStatusBadge(metrics.kafka.status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Messages/min</p>
            <p className="text-lg font-bold">{metrics.kafka.messagesPerMinute}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total messages</p>
            <p className="text-sm">{metrics.kafka.totalMessages.toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-500" />
              <CardTitle className="text-sm">Spark</CardTitle>
            </div>
            {getStatusBadge(metrics.spark.status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Enregistrements traités</p>
            <p className="text-lg font-bold">{metrics.spark.processedRecords}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Temps moyen (ms)</p>
            <p className="text-sm">{metrics.spark.averageProcessingTime.toFixed(1)}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-green-500" />
              <CardTitle className="text-sm">Base de données</CardTitle>
            </div>
            {getStatusBadge(metrics.database.status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Connexions actives</p>
            <p className="text-lg font-bold">{metrics.database.connections}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Temps de réponse (ms)</p>
            <p className="text-sm">{metrics.database.responseTime.toFixed(1)}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-purple-500" />
              <CardTitle className="text-sm">API</CardTitle>
            </div>
            {getStatusBadge(metrics.api.status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Requêtes/min</p>
            <p className="text-lg font-bold">{metrics.api.requestsPerMinute}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Taux de succès</p>
            <div className="space-y-1">
              <p className="text-sm">{metrics.api.successRate.toFixed(1)}%</p>
              <Progress value={metrics.api.successRate} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
