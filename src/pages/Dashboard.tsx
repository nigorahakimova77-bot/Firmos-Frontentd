import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { t, formatCurrency } from '../lib/translations';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AgentChat } from '../components/chat/AgentChat';
import { 
  Brain, 
  AlertTriangle, 
  TrendingDown,
  CheckCircle,
  Shield,
  Scale,
  ShoppingCart,
  Wallet,
  Megaphone,
  Receipt,
} from 'lucide-react';

interface DashboardData {
  overall_status: string;
  status_color: string;
  top_priorities: Array<{
    priority: number;
    issue: string;
    agent: string;
    risk_score: number;
    money_impact: number;
  }>;
  today_actions: string[];
  daily_message: string;
  agent_summaries: {
    sales: { status: string; message: string };
    cashflow: { status: string; message: string };
    tax: { status: string; message: string };
    marketing: { status: string; message: string };
    compliance: { status: string; message: string };
    cybersecurity: { status: string; message: string };
  };
}

const agentIcons: Record<string, any> = {
  sales: ShoppingCart,
  cashflow: Wallet,
  tax: Receipt,
  marketing: Megaphone,
  compliance: Scale,
  cybersecurity: Shield,
};

const statusColors: Record<string, string> = {
  green: 'bg-green-500',
  yellow: 'bg-yellow-500',
  red: 'bg-red-500',
};

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const response = await api.agents.companyBrain.dashboard();
    if (response.data) {
      setData(response.data as DashboardData);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-500">{t(language, 'common.loading')}</p>
      </div>
    );
  }

  const getStatusText = (status: string) => {
    if (status === 'green') return t(language, 'status.safe');
    if (status === 'yellow') return t(language, 'status.warning');
    return t(language, 'status.critical');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Brain className="w-8 h-8 text-blue-600" />
            {t(language, 'agents.companyBrain.title')}
          </h1>
          <p className="text-slate-500 mt-1">{t(language, 'agents.companyBrain.description')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle>{t(language, 'agents.companyBrain.overallStatus')}</CardTitle>
                <div className={`w-4 h-4 rounded-full ${statusColors[data?.status_color || 'green']}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className={`w-20 h-20 rounded-full ${statusColors[data?.status_color || 'green']} flex items-center justify-center`}>
                  {data?.status_color === 'green' && <CheckCircle className="w-10 h-10 text-white" />}
                  {data?.status_color === 'yellow' && <AlertTriangle className="w-10 h-10 text-white" />}
                  {data?.status_color === 'red' && <AlertTriangle className="w-10 h-10 text-white" />}
                </div>
                <div>
                  <p className="text-2xl font-bold">{getStatusText(data?.status_color || 'green')}</p>
                  <p className="text-slate-500">{data?.daily_message}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t(language, 'agents.companyBrain.topPriorities')}</CardTitle>
            </CardHeader>
            <CardContent>
              {data?.top_priorities && data.top_priorities.length > 0 ? (
                <div className="space-y-4">
                  {data.top_priorities.map((priority, index) => {
                    const Icon = agentIcons[priority.agent] || Brain;
                    return (
                      <div key={index} className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                        <div className="flex-shrink-0">
                          <Badge variant={priority.risk_score > 70 ? 'destructive' : priority.risk_score > 40 ? 'secondary' : 'default'}>
                            #{priority.priority}
                          </Badge>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Icon className="w-4 h-4 text-slate-500" />
                            <span className="text-sm text-slate-500 capitalize">{priority.agent}</span>
                          </div>
                          <p className="font-medium">{priority.issue}</p>
                          {priority.money_impact > 0 && (
                            <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
                              <TrendingDown className="w-4 h-4" />
                              {formatCurrency(priority.money_impact, language)}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-500">
                            {language === 'uz' ? 'Xavf' : 'Риск'}: {priority.risk_score}%
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Hozircha muammolar yo\'q' : 'Пока нет проблем'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t(language, 'agents.companyBrain.todayActions')}</CardTitle>
            </CardHeader>
            <CardContent>
              {data?.today_actions && data.today_actions.length > 0 ? (
                <ul className="space-y-3">
                  {data.today_actions.map((action, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                      </div>
                      <p>{action}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Bugun uchun vazifalar yo\'q' : 'Нет задач на сегодня'}
                </p>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {data?.agent_summaries && Object.entries(data.agent_summaries).map(([agent, summary]) => {
              const Icon = agentIcons[agent] || Brain;
              const statusColor = summary.status === 'green' ? 'border-green-500' : summary.status === 'yellow' ? 'border-yellow-500' : 'border-red-500';
              return (
                <Card key={agent} className={`border-l-4 ${statusColor}`}>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-5 h-5 text-slate-600" />
                      <span className="font-medium capitalize">{agent}</span>
                    </div>
                    <p className="text-sm text-slate-500">{summary.message}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-1 h-[600px]">
          <AgentChat 
            agentType="company_brain" 
            agentName={t(language, 'agents.companyBrain.title')} 
          />
        </div>
      </div>
    </div>
  );
}
