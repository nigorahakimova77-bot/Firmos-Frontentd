import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { t } from '../lib/translations';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AgentChat } from '../components/chat/AgentChat';
import { 
  Shield, 
  AlertTriangle,
  Activity,
  Server,
  Lock,
  Eye,
} from 'lucide-react';

interface CybersecurityData {
  security_score: number;
  risk_level: string;
  critical_incidents: number;
  medium_incidents: number;
  low_incidents: number;
  infra_health: {
    cpu_usage: number;
    ram_usage: number;
    error_rate: number;
    health_score: number;
  };
  recent_events: Array<{
    id: number;
    event_type: string;
    severity: string;
    description: string;
    created_at: string;
    is_resolved: boolean;
  }>;
  ai_insight: string;
}

interface ThreatData {
  threats: Array<{
    pattern: string;
    occurrences: number;
    last_seen: string;
    risk_level: string;
  }>;
}

export function Cybersecurity() {
  const [data, setData] = useState<CybersecurityData | null>(null);
  const [threats, setThreats] = useState<ThreatData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [dashboardRes, threatsRes] = await Promise.all([
      api.agents.cybersecurity.dashboard(),
      api.agents.cybersecurity.recurringThreats(),
    ]);
    if (dashboardRes.data) setData(dashboardRes.data as CybersecurityData);
    if (threatsRes.data) setThreats(threatsRes.data as ThreatData);
    setIsLoading(false);
  };

  const getSeverityBadge = (severity: string) => {
    if (severity === 'CRITICAL') return <Badge variant="destructive">{language === 'uz' ? 'Kritik' : 'Критический'}</Badge>;
    if (severity === 'HIGH') return <Badge variant="destructive">{language === 'uz' ? 'Yuqori' : 'Высокий'}</Badge>;
    if (severity === 'MEDIUM') return <Badge variant="secondary">{language === 'uz' ? "O'rta" : 'Средний'}</Badge>;
    return <Badge variant="default">{language === 'uz' ? 'Past' : 'Низкий'}</Badge>;
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-500">{t(language, 'common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <Shield className="w-8 h-8 text-red-600" />
          {t(language, 'agents.cybersecurity.title')}
        </h1>
        <p className="text-slate-500 mt-1">{t(language, 'agents.cybersecurity.description')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-l-4 border-l-red-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.cybersecurity.securityStatus')}</p>
                    <p className={`text-2xl font-bold ${(data?.security_score || 0) >= 80 ? 'text-green-600' : (data?.security_score || 0) >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {data?.security_score || 0}/100
                    </p>
                  </div>
                  <Shield className={`w-8 h-8 ${(data?.security_score || 0) >= 80 ? 'text-green-500' : (data?.security_score || 0) >= 50 ? 'text-yellow-500' : 'text-red-500'}`} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{language === 'uz' ? 'Kritik' : 'Критические'}</p>
                    <p className="text-2xl font-bold text-red-600">{data?.critical_incidents || 0}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{language === 'uz' ? "O'rta" : 'Средние'}</p>
                    <p className="text-2xl font-bold text-yellow-600">{data?.medium_incidents || 0}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{language === 'uz' ? 'Past' : 'Низкие'}</p>
                    <p className="text-2xl font-bold text-green-600">{data?.low_incidents || 0}</p>
                  </div>
                  <Activity className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {data?.ai_insight && (
            <Card className="border-l-4 border-l-red-500">
              <CardContent className="pt-6">
                <p className="text-slate-700">{data.ai_insight}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="w-5 h-5" />
                {t(language, 'agents.cybersecurity.infraHealth')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.infra_health ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-50 rounded-lg text-center">
                    <p className="text-sm text-slate-500">CPU</p>
                    <p className={`text-2xl font-bold ${data.infra_health.cpu_usage > 80 ? 'text-red-600' : data.infra_health.cpu_usage > 60 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {data.infra_health.cpu_usage}%
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg text-center">
                    <p className="text-sm text-slate-500">RAM</p>
                    <p className={`text-2xl font-bold ${data.infra_health.ram_usage > 80 ? 'text-red-600' : data.infra_health.ram_usage > 60 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {data.infra_health.ram_usage}%
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg text-center">
                    <p className="text-sm text-slate-500">{language === 'uz' ? 'Xatolar' : 'Ошибки'}</p>
                    <p className={`text-2xl font-bold ${data.infra_health.error_rate > 5 ? 'text-red-600' : data.infra_health.error_rate > 2 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {data.infra_health.error_rate}%
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg text-center">
                    <p className="text-sm text-slate-500">{language === 'uz' ? "Sog'liq" : 'Здоровье'}</p>
                    <p className={`text-2xl font-bold ${getHealthColor(data.infra_health.health_score)}`}>
                      {data.infra_health.health_score}/100
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? "Ma'lumot yo'q" : 'Нет данных'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                {t(language, 'agents.cybersecurity.incidents')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.recent_events && data.recent_events.length > 0 ? (
                <div className="space-y-4">
                  {data.recent_events.map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium">{event.event_type}</p>
                          {event.is_resolved && (
                            <Badge variant="outline" className="text-green-600 border-green-600">
                              {language === 'uz' ? 'Hal qilindi' : 'Решено'}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-500">{event.description}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {new Date(event.created_at).toLocaleString(language === 'uz' ? 'uz-UZ' : 'ru-RU')}
                        </p>
                      </div>
                      <div className="text-right">
                        {getSeverityBadge(event.severity)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Hodisalar yo\'q' : 'Нет инцидентов'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-orange-500" />
                {t(language, 'agents.cybersecurity.recurringThreats')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {threats?.threats && threats.threats.length > 0 ? (
                <div className="space-y-4">
                  {threats.threats.map((threat, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium">{threat.pattern}</p>
                        <p className="text-sm text-slate-500">
                          {language === 'uz' ? "So'nggi ko'rilgan" : 'Последний раз'}: {new Date(threat.last_seen).toLocaleDateString(language === 'uz' ? 'uz-UZ' : 'ru-RU')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-orange-600">{threat.occurrences}x</p>
                        {getSeverityBadge(threat.risk_level)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Takrorlanuvchi xavflar yo\'q' : 'Нет повторяющихся угроз'}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 h-[600px]">
          <AgentChat 
            agentType="cybersecurity" 
            agentName={t(language, 'agents.cybersecurity.title')} 
          />
        </div>
      </div>
    </div>
  );
}
