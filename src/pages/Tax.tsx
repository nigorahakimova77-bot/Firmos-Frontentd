import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { t, formatCurrency } from '../lib/translations';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AgentChat } from '../components/chat/AgentChat';
import { 
  Receipt, 
  AlertTriangle,
  TrendingDown,
  Lightbulb,
  FileText,
} from 'lucide-react';

interface TaxData {
  tax_risk_score: number;
  risk_level: string;
  potential_overpayment: number;
  optimization_potential: number;
  risk_factors: Array<{
    factor: string;
    impact: string;
    description: string;
  }>;
  ai_insight: string;
}

interface OptimizationData {
  suggestions: Array<{
    article: string;
    description: string;
    potential_savings: number;
    risk_level: string;
  }>;
}

export function Tax() {
  const [data, setData] = useState<TaxData | null>(null);
  const [optimization, setOptimization] = useState<OptimizationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [dashboardRes, optimizationRes] = await Promise.all([
      api.agents.tax.dashboard(),
      api.agents.tax.optimization(),
    ]);
    if (dashboardRes.data) setData(dashboardRes.data as TaxData);
    if (optimizationRes.data) setOptimization(optimizationRes.data as OptimizationData);
    setIsLoading(false);
  };

  const getRiskBadge = (level: string) => {
    if (level === 'HIGH') return <Badge variant="destructive">{language === 'uz' ? 'Yuqori' : 'Высокий'}</Badge>;
    if (level === 'MEDIUM') return <Badge variant="secondary">{language === 'uz' ? "O'rta" : 'Средний'}</Badge>;
    return <Badge variant="default">{language === 'uz' ? 'Past' : 'Низкий'}</Badge>;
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
          <Receipt className="w-8 h-8 text-green-600" />
          {t(language, 'agents.tax.title')}
        </h1>
        <p className="text-slate-500 mt-1">{t(language, 'agents.tax.description')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.tax.taxRisk')}</p>
                    <p className={`text-2xl font-bold ${(data?.tax_risk_score || 0) > 70 ? 'text-red-600' : (data?.tax_risk_score || 0) > 40 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {data?.tax_risk_score || 0}/100
                    </p>
                  </div>
                  <AlertTriangle className={`w-8 h-8 ${(data?.tax_risk_score || 0) > 70 ? 'text-red-500' : (data?.tax_risk_score || 0) > 40 ? 'text-yellow-500' : 'text-green-500'}`} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.tax.overpayment')}</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {formatCurrency(data?.potential_overpayment || 0, language)}
                    </p>
                  </div>
                  <TrendingDown className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.tax.optimization')}</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(data?.optimization_potential || 0, language)}
                    </p>
                  </div>
                  <Lightbulb className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {data?.ai_insight && (
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="pt-6">
                <p className="text-slate-700">{data.ai_insight}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                {language === 'uz' ? 'Xavf omillari' : 'Факторы риска'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.risk_factors && data.risk_factors.length > 0 ? (
                <div className="space-y-4">
                  {data.risk_factors.map((factor, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">{factor.factor}</p>
                        <Badge variant={factor.impact === 'HIGH' ? 'destructive' : factor.impact === 'MEDIUM' ? 'secondary' : 'default'}>
                          {factor.impact}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600">{factor.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Xavf omillari aniqlanmadi' : 'Факторы риска не обнаружены'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-green-500" />
                {language === 'uz' ? 'Optimizatsiya takliflari' : 'Предложения по оптимизации'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {optimization?.suggestions && optimization.suggestions.length > 0 ? (
                <div className="space-y-4">
                  {optimization.suggestions.map((suggestion, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-500" />
                          <p className="font-medium">{suggestion.article}</p>
                        </div>
                        {getRiskBadge(suggestion.risk_level)}
                      </div>
                      <p className="text-sm text-slate-600 mb-2">{suggestion.description}</p>
                      <p className="text-sm font-medium text-green-600">
                        {language === 'uz' ? 'Potensial tejash' : 'Потенциальная экономия'}: {formatCurrency(suggestion.potential_savings, language)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Takliflar yo\'q' : 'Нет предложений'}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 h-[600px]">
          <AgentChat 
            agentType="tax" 
            agentName={t(language, 'agents.tax.title')} 
          />
        </div>
      </div>
    </div>
  );
}
