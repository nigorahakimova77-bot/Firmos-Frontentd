import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { t, formatCurrency } from '../lib/translations';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AgentChat } from '../components/chat/AgentChat';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown,
  Clock,
  AlertTriangle,
  Droplets,
} from 'lucide-react';

interface CashflowData {
  runway_days: number;
  current_balance: number;
  burn_rate: number;
  today_income: number;
  today_expense: number;
  today_net: number;
  heavy_expenses: Array<{
    id: number;
    category: string;
    amount: number;
    impact_ratio: number;
    weight_status: string;
  }>;
  ai_insight: string;
}

interface LeakData {
  leaks: Array<{
    vendor: string;
    monthly_total: number;
    transaction_count: number;
  }>;
}

export function Cashflow() {
  const [data, setData] = useState<CashflowData | null>(null);
  const [leaks, setLeaks] = useState<LeakData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [dashboardRes, leaksRes] = await Promise.all([
      api.agents.cashflow.dashboard(),
      api.agents.cashflow.leaks(),
    ]);
    if (dashboardRes.data) setData(dashboardRes.data as CashflowData);
    if (leaksRes.data) setLeaks(leaksRes.data as LeakData);
    setIsLoading(false);
  };

  const getWeightBadge = (status: string) => {
    if (status === 'HEAVY') return <Badge variant="destructive">{language === 'uz' ? "Og'ir" : 'Тяжелый'}</Badge>;
    if (status === 'SUSPICIOUS') return <Badge variant="secondary">{language === 'uz' ? 'Shubhali' : 'Подозрительный'}</Badge>;
    return <Badge variant="default">{language === 'uz' ? 'Foydali' : 'Полезный'}</Badge>;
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
          <Wallet className="w-8 h-8 text-purple-600" />
          {t(language, 'agents.cashflow.title')}
        </h1>
        <p className="text-slate-500 mt-1">{t(language, 'agents.cashflow.description')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.cashflow.runway')}</p>
                    <p className={`text-2xl font-bold ${(data?.runway_days || 0) < 30 ? 'text-red-600' : (data?.runway_days || 0) < 60 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {data?.runway_days || 0} {t(language, 'common.days')}
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.cashflow.todayNet')}</p>
                    <p className={`text-2xl font-bold ${(data?.today_net || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(data?.today_net || 0, language)}
                    </p>
                  </div>
                  {(data?.today_net || 0) >= 0 ? (
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  ) : (
                    <TrendingDown className="w-8 h-8 text-red-500" />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{language === 'uz' ? 'Joriy balans' : 'Текущий баланс'}</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {formatCurrency(data?.current_balance || 0, language)}
                    </p>
                  </div>
                  <Wallet className="w-8 h-8 text-slate-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {data?.ai_insight && (
            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="pt-6">
                <p className="text-slate-700">{data.ai_insight}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                {t(language, 'agents.cashflow.heavyExpenses')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.heavy_expenses && data.heavy_expenses.length > 0 ? (
                <div className="space-y-4">
                  {data.heavy_expenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium">{expense.category}</p>
                        <p className="text-sm text-slate-500">
                          {language === 'uz' ? 'Ta\'sir nisbati' : 'Коэффициент влияния'}: {(expense.impact_ratio * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-red-600">{formatCurrency(expense.amount, language)}</p>
                        {getWeightBadge(expense.weight_status)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? "Og'ir xarajatlar yo'q" : 'Нет тяжелых расходов'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-blue-500" />
                {t(language, 'agents.cashflow.leaks')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leaks?.leaks && leaks.leaks.length > 0 ? (
                <div className="space-y-4">
                  {leaks.leaks.map((leak, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium">{leak.vendor}</p>
                        <p className="text-sm text-slate-500">
                          {language === 'uz' ? 'Tranzaksiyalar' : 'Транзакции'}: {leak.transaction_count}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-orange-600">{formatCurrency(leak.monthly_total, language)}</p>
                        <p className="text-sm text-slate-500">{language === 'uz' ? '/oy' : '/месяц'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Yashirin oqishlar aniqlanmadi' : 'Скрытых утечек не обнаружено'}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 h-[600px]">
          <AgentChat 
            agentType="cashflow" 
            agentName={t(language, 'agents.cashflow.title')} 
          />
        </div>
      </div>
    </div>
  );
}
