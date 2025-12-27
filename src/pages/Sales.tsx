import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { t, formatCurrency } from '../lib/translations';
import api from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AgentChat } from '../components/chat/AgentChat';
import { 
  ShoppingCart, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  Users,
  BarChart3,
} from 'lucide-react';

interface SalesData {
  today_profit: number;
  risky_orders_count: number;
  loss_customers_count: number;
  orders_by_source: Record<string, number>;
  recent_orders: Array<{
    id: number;
    order_amount: number;
    risk_score: number;
    risk_level: string;
    order_source: string;
    created_at: string;
  }>;
  ai_insight: string;
}

interface ChannelData {
  channels: Array<{
    source: string;
    order_count: number;
    total_revenue: number;
    total_cost: number;
    net_profit: number;
  }>;
}

export function Sales() {
  const [data, setData] = useState<SalesData | null>(null);
  const [channels, setChannels] = useState<ChannelData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [dashboardRes, channelsRes] = await Promise.all([
      api.agents.sales.dashboard(),
      api.agents.sales.channels(),
    ]);
    if (dashboardRes.data) setData(dashboardRes.data as SalesData);
    if (channelsRes.data) setChannels(channelsRes.data as ChannelData);
    setIsLoading(false);
  };

  const getRiskBadge = (level: string) => {
    if (level === 'HIGH') return <Badge variant="destructive">{t(language, 'agents.sales.riskHigh')}</Badge>;
    if (level === 'MEDIUM') return <Badge variant="secondary">{t(language, 'agents.sales.riskMedium')}</Badge>;
    return <Badge variant="default">{t(language, 'agents.sales.riskLow')}</Badge>;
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
          <ShoppingCart className="w-8 h-8 text-blue-600" />
          {t(language, 'agents.sales.title')}
        </h1>
        <p className="text-slate-500 mt-1">{t(language, 'agents.sales.description')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.sales.todayProfit')}</p>
                    <p className={`text-2xl font-bold ${(data?.today_profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(data?.today_profit || 0, language)}
                    </p>
                  </div>
                  {(data?.today_profit || 0) >= 0 ? (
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
                    <p className="text-sm text-slate-500">{t(language, 'agents.sales.riskyOrders')}</p>
                    <p className="text-2xl font-bold text-orange-600">{data?.risky_orders_count || 0}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{t(language, 'agents.sales.lossCustomers')}</p>
                    <p className="text-2xl font-bold text-red-600">{data?.loss_customers_count || 0}</p>
                  </div>
                  <Users className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {data?.ai_insight && (
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="pt-6">
                <p className="text-slate-700">{data.ai_insight}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                {t(language, 'agents.sales.channels')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {channels?.channels && channels.channels.length > 0 ? (
                <div className="space-y-4">
                  {channels.channels.map((channel, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium capitalize">{channel.source}</p>
                        <p className="text-sm text-slate-500">
                          {language === 'uz' ? 'Zakazlar' : 'Заказы'}: {channel.order_count}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${channel.net_profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(channel.net_profit, language)}
                        </p>
                        <p className="text-sm text-slate-500">
                          {language === 'uz' ? 'Sof foyda' : 'Чистая прибыль'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Kanal ma\'lumotlari yo\'q' : 'Нет данных о каналах'}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{language === 'uz' ? 'So\'nggi zakazlar' : 'Последние заказы'}</CardTitle>
            </CardHeader>
            <CardContent>
              {data?.recent_orders && data.recent_orders.length > 0 ? (
                <div className="space-y-3">
                  {data.recent_orders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium">#{order.id}</p>
                        <p className="text-sm text-slate-500 capitalize">{order.order_source}</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium">{formatCurrency(order.order_amount, language)}</p>
                      </div>
                      <div className="text-right">
                        {getRiskBadge(order.risk_level)}
                        <p className="text-sm text-slate-500 mt-1">{order.risk_score}/100</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  {language === 'uz' ? 'Zakazlar yo\'q' : 'Нет заказов'}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 h-[600px]">
          <AgentChat 
            agentType="sales" 
            agentName={t(language, 'agents.sales.title')} 
          />
        </div>
      </div>
    </div>
  );
}
