import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { t } from '../lib/translations';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AgentChat } from '../components/chat/AgentChat';
import { 
  Scale, 
  AlertTriangle,
  Calendar,
  FileText,
  Clock,
} from 'lucide-react';

interface ComplianceData {
  legal_risk_score: number;
  risk_level: string;
  pending_items: number;
  overdue_items: number;
  upcoming_deadlines: Array<{
    id: number;
    title: string;
    deadline: string;
    days_until: number;
    priority: string;
  }>;
  risk_factors: Array<{
    area: string;
    risk_level: string;
    description: string;
  }>;
  ai_insight: string;
}

interface RegulationData {
  changes: Array<{
    title: string;
    effective_date: string;
    impact: string;
    description: string;
  }>;
}

export function Compliance() {
  const [data, setData] = useState<ComplianceData | null>(null);
  const [regulations, setRegulations] = useState<RegulationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [dashboardRes, regulationsRes] = await Promise.all([
      api.agents.compliance.dashboard(),
      api.agents.compliance.regulationChanges(),
    ]);
    if (dashboardRes.data) setData(dashboardRes.data as ComplianceData);
    if (regulationsRes.data) setRegulations(regulationsRes.data as RegulationData);
    setIsLoading(false);
  };

  const getRiskBadge = (level: string) => {
    if (level === 'HIGH') return <Badge variant="destructive">{language === 'uz' ? 'Yuqori' : 'Высокий'}</Badge>;
    if (level === 'MEDIUM') return <Badge variant="secondary">{language === 'uz' ? "O'rta" : 'Средний'}</Badge>;
    return <Badge variant="default">{language === 'uz' ? 'Past' : 'Низкий'}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    if (priority === 'CRITICAL') return <Badge variant="destructive">{language === 'uz' ? 'Kritik' : 'Критический'}</Badge>;
    if (priority === 'HIGH') return <Badge variant="secondary">{language === 'uz' ? 'Yuqori' : 'Высокий'}</Badge>;
    return <Badge variant="default">{language === 'uz' ? 'Oddiy' : 'Обычный'}</Badge>;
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
          <Scale className="w-8 h-8 text-indigo-600" />
          {t(language, 'agents.compliance.title')}
        </h1>
        <p className="text-slate-500 mt-1">{t(language, 'agents.compliance.description')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-l-4 border-l-indigo-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.compliance.legalRisk')}</p>
                    <p className={`text-2xl font-bold ${(data?.legal_risk_score || 0) > 70 ? 'text-red-600' : (data?.legal_risk_score || 0) > 40 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {data?.legal_risk_score || 0}/100
                    </p>
                  </div>
                  <AlertTriangle className={`w-8 h-8 ${(data?.legal_risk_score || 0) > 70 ? 'text-red-500' : (data?.legal_risk_score || 0) > 40 ? 'text-yellow-500' : 'text-green-500'}`} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{language === 'uz' ? 'Kutilayotgan' : 'Ожидающие'}</p>
                    <p className="text-2xl font-bold text-orange-600">{data?.pending_items || 0}</p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{language === 'uz' ? "Muddati o'tgan" : 'Просроченные'}</p>
                    <p className="text-2xl font-bold text-red-600">{data?.overdue_items || 0}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {data?.ai_insight && (
            <Card className="border-l-4 border-l-indigo-500">
              <CardContent className="pt-6">
                <p className="text-slate-700">{data.ai_insight}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {t(language, 'agents.compliance.upcomingDeadlines')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.upcoming_deadlines && data.upcoming_deadlines.length > 0 ? (
                <div className="space-y-4">
                  {data.upcoming_deadlines.map((deadline) => (
                    <div key={deadline.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium">{deadline.title}</p>
                        <p className="text-sm text-slate-500">
                          {new Date(deadline.deadline).toLocaleDateString(language === 'uz' ? 'uz-UZ' : 'ru-RU')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${deadline.days_until <= 7 ? 'text-red-600' : deadline.days_until <= 14 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {deadline.days_until} {t(language, 'common.days')}
                        </p>
                        {getPriorityBadge(deadline.priority)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Yaqinlashayotgan muddatlar yo\'q' : 'Нет предстоящих сроков'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                {language === 'uz' ? 'Xavf sohalari' : 'Области риска'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.risk_factors && data.risk_factors.length > 0 ? (
                <div className="space-y-4">
                  {data.risk_factors.map((factor, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">{factor.area}</p>
                        {getRiskBadge(factor.risk_level)}
                      </div>
                      <p className="text-sm text-slate-600">{factor.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Xavf sohalari aniqlanmadi' : 'Области риска не обнаружены'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                {t(language, 'agents.compliance.regulationChanges')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {regulations?.changes && regulations.changes.length > 0 ? (
                <div className="space-y-4">
                  {regulations.changes.map((change, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">{change.title}</p>
                        <Badge variant={change.impact === 'HIGH' ? 'destructive' : change.impact === 'MEDIUM' ? 'secondary' : 'default'}>
                          {change.impact}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500 mb-2">
                        {language === 'uz' ? 'Kuchga kirish' : 'Вступает в силу'}: {new Date(change.effective_date).toLocaleDateString(language === 'uz' ? 'uz-UZ' : 'ru-RU')}
                      </p>
                      <p className="text-sm text-slate-600">{change.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? "Qonun o'zgarishlari yo'q" : 'Нет изменений в законодательстве'}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 h-[600px]">
          <AgentChat 
            agentType="compliance" 
            agentName={t(language, 'agents.compliance.title')} 
          />
        </div>
      </div>
    </div>
  );
}
