import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { t, formatCurrency } from '../lib/translations';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AgentChat } from '../components/chat/AgentChat';
import { 
  Megaphone, 
  TrendingUp,
  Target,
  DollarSign,
  BarChart3,
} from 'lucide-react';

interface MarketingData {
  total_spend: number;
  total_revenue: number;
  overall_roi: number;
  best_campaign: {
    name: string;
    roi: number;
    revenue: number;
  } | null;
  campaigns: Array<{
    id: number;
    name: string;
    channel: string;
    spend: number;
    revenue: number;
    roi: number;
    status: string;
  }>;
  ai_insight: string;
}

interface BudgetData {
  recommendations: Array<{
    channel: string;
    current_spend: number;
    recommended_spend: number;
    expected_roi_change: number;
    reason: string;
  }>;
}

export function Marketing() {
  const [data, setData] = useState<MarketingData | null>(null);
  const [budget, setBudget] = useState<BudgetData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [dashboardRes, budgetRes] = await Promise.all([
      api.agents.marketing.dashboard(),
      api.agents.marketing.budgetRecommendations(),
    ]);
    if (dashboardRes.data) setData(dashboardRes.data as MarketingData);
    if (budgetRes.data) setBudget(budgetRes.data as BudgetData);
    setIsLoading(false);
  };

  const getRoiBadge = (roi: number) => {
    if (roi > 200) return <Badge variant="default" className="bg-green-500">{roi.toFixed(0)}%</Badge>;
    if (roi > 100) return <Badge variant="secondary">{roi.toFixed(0)}%</Badge>;
    return <Badge variant="destructive">{roi.toFixed(0)}%</Badge>;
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
          <Megaphone className="w-8 h-8 text-pink-600" />
          {t(language, 'agents.marketing.title')}
        </h1>
        <p className="text-slate-500 mt-1">{t(language, 'agents.marketing.description')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-l-4 border-l-pink-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.marketing.realRoi')}</p>
                    <p className={`text-2xl font-bold ${(data?.overall_roi || 0) > 100 ? 'text-green-600' : 'text-red-600'}`}>
                      {(data?.overall_roi || 0).toFixed(0)}%
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-pink-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{language === 'uz' ? 'Umumiy xarajat' : 'Общие расходы'}</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {formatCurrency(data?.total_spend || 0, language)}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-slate-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{language === 'uz' ? 'Umumiy daromad' : 'Общий доход'}</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(data?.total_revenue || 0, language)}
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {data?.best_campaign && (
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <Target className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.marketing.bestCampaign')}</p>
                    <p className="text-xl font-bold">{data.best_campaign.name}</p>
                    <p className="text-sm text-green-600">ROI: {data.best_campaign.roi.toFixed(0)}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {data?.ai_insight && (
            <Card className="border-l-4 border-l-pink-500">
              <CardContent className="pt-6">
                <p className="text-slate-700">{data.ai_insight}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                {language === 'uz' ? 'Kampaniyalar' : 'Кампании'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.campaigns && data.campaigns.length > 0 ? (
                <div className="space-y-4">
                  {data.campaigns.map((campaign) => (
                    <div key={campaign.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium">{campaign.name}</p>
                        <p className="text-sm text-slate-500 capitalize">{campaign.channel}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-slate-500">{language === 'uz' ? 'Xarajat' : 'Расход'}</p>
                        <p className="font-medium">{formatCurrency(campaign.spend, language)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-slate-500">{language === 'uz' ? 'Daromad' : 'Доход'}</p>
                        <p className="font-medium text-green-600">{formatCurrency(campaign.revenue, language)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-500">ROI</p>
                        {getRoiBadge(campaign.roi)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Kampaniyalar yo\'q' : 'Нет кампаний'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-500" />
                {t(language, 'agents.marketing.budgetRecommendation')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {budget?.recommendations && budget.recommendations.length > 0 ? (
                <div className="space-y-4">
                  {budget.recommendations.map((rec, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium capitalize">{rec.channel}</p>
                        <Badge variant={rec.expected_roi_change > 0 ? 'default' : 'secondary'}>
                          {rec.expected_roi_change > 0 ? '+' : ''}{rec.expected_roi_change.toFixed(0)}% ROI
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm mb-2">
                        <span className="text-slate-500">
                          {language === 'uz' ? 'Hozirgi' : 'Текущий'}: {formatCurrency(rec.current_spend, language)}
                        </span>
                        <span className="text-green-600">
                          {language === 'uz' ? 'Tavsiya' : 'Рекомендация'}: {formatCurrency(rec.recommended_spend, language)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Tavsiyalar yo\'q' : 'Нет рекомендаций'}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 h-[600px]">
          <AgentChat 
            agentType="marketing" 
            agentName={t(language, 'agents.marketing.title')} 
          />
        </div>
      </div>
    </div>
  );
}
