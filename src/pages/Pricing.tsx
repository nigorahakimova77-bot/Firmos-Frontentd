import { useAuth } from '../contexts/AuthContext';
import { t } from '../lib/translations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  CreditCard, 
  Check,
  X,
  Star,
} from 'lucide-react';

interface PlanFeature {
  name: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: string;
  priceValue: number;
  description: string;
  features: PlanFeature[];
  highlighted?: boolean;
}

export function Pricing() {
  const { user, language } = useAuth();

  const plans: Plan[] = [
    {
      id: 'start',
      name: 'START',
      price: '$39',
      priceValue: 39,
      description: language === 'uz' ? 'Kichik biznes uchun' : 'Для малого бизнеса',
      features: [
        { name: 'Sales Agent', included: true },
        { name: 'Cashflow Brain', included: true },
        { name: 'Marketing Agent', included: true },
        { name: 'Company Brain (' + (language === 'uz' ? 'asosiy' : 'базовый') + ')', included: true },
        { name: language === 'uz' ? '1 ta bank ulanish' : '1 банковское подключение', included: true },
        { name: 'Tax Optimizer', included: false },
        { name: 'Compliance Agent', included: false },
        { name: 'Cybersecurity Agent', included: false },
      ],
    },
    {
      id: 'grow',
      name: 'GROW',
      price: '$79',
      priceValue: 79,
      description: language === 'uz' ? 'Faol SMB uchun' : 'Для активного SMB',
      highlighted: true,
      features: [
        { name: 'Sales Agent', included: true },
        { name: 'Cashflow Brain', included: true },
        { name: 'Marketing Agent', included: true },
        { name: 'Tax Optimizer', included: true },
        { name: 'Compliance Agent', included: true },
        { name: 'Company Brain (' + (language === 'uz' ? "to'liq" : 'полный') + ')', included: true },
        { name: language === 'uz' ? '3 ta bank ulanish' : '3 банковских подключения', included: true },
        { name: 'Cybersecurity Agent (' + (language === 'uz' ? 'cheklangan' : 'ограниченный') + ')', included: true },
      ],
    },
    {
      id: 'pro',
      name: 'PRO',
      price: '$149',
      priceValue: 149,
      description: language === 'uz' ? 'Katta aylanishli biznes uchun' : 'Для крупного бизнеса',
      features: [
        { name: language === 'uz' ? "Barcha agentlar TO'LIQ" : 'Все агенты ПОЛНОСТЬЮ', included: true },
        { name: 'Cybersecurity Agent (real-time)', included: true },
        { name: 'What-if ' + (language === 'uz' ? 'simulyatsiyalar' : 'симуляции'), included: true },
        { name: 'Investor mode', included: true },
        { name: language === 'uz' ? 'Cheksiz bank va kanallar' : 'Безлимитные банки и каналы', included: true },
        { name: language === 'uz' ? 'Telegram ogohlantirishlar' : 'Telegram уведомления', included: true },
        { name: language === 'uz' ? 'Ustuvor yordam' : 'Приоритетная поддержка', included: true },
        { name: language === 'uz' ? 'API kirish' : 'API доступ', included: true },
      ],
    },
  ];

  const handleSelectPlan = (planId: string) => {
    alert(language === 'uz' 
      ? `${planId.toUpperCase()} tarifini tanlash uchun biz bilan bog'laning` 
      : `Свяжитесь с нами для выбора тарифа ${planId.toUpperCase()}`);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center justify-center gap-3">
          <CreditCard className="w-8 h-8 text-blue-600" />
          {t(language, 'pricing.title')}
        </h1>
        <p className="text-slate-500 mt-2 max-w-2xl mx-auto">
          {language === 'uz' 
            ? "Biznesingiz uchun eng mos tarifni tanlang. Barcha tariflar 7 kunlik bepul sinov bilan boshlanadi."
            : 'Выберите подходящий тариф для вашего бизнеса. Все тарифы начинаются с 7-дневной бесплатной пробной версии.'}
        </p>
      </div>

      {user?.subscription_plan === 'free_trial' && user?.trial_days_left !== undefined && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-orange-800">
                  {language === 'uz' ? 'Bepul sinov davom etmoqda' : 'Бесплатная пробная версия активна'}
                </p>
                <p className="text-sm text-orange-600">
                  {language === 'uz' 
                    ? `Sinovingiz ${user.trial_days_left} kundan keyin tugaydi`
                    : `Ваша пробная версия истекает через ${user.trial_days_left} дней`}
                </p>
              </div>
              <Badge variant="outline" className="border-orange-500 text-orange-700">
                {user.trial_days_left} {t(language, 'common.days')}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={`relative ${plan.highlighted ? 'border-2 border-purple-500 shadow-lg' : ''}`}
          >
            {plan.highlighted && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-purple-500 flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  {language === 'uz' ? 'Mashhur' : 'Популярный'}
                </Badge>
              </div>
            )}
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-slate-500">/{language === 'uz' ? 'oy' : 'месяц'}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    {feature.included ? (
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    ) : (
                      <X className="w-5 h-5 text-slate-300 flex-shrink-0" />
                    )}
                    <span className={feature.included ? '' : 'text-slate-400'}>{feature.name}</span>
                  </li>
                ))}
              </ul>
              <Button 
                className={`w-full ${plan.highlighted ? 'bg-purple-500 hover:bg-purple-600' : ''}`}
                variant={plan.highlighted ? 'default' : 'outline'}
                onClick={() => handleSelectPlan(plan.id)}
              >
                {t(language, 'pricing.selectPlan')}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-slate-900 text-white">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">ENTERPRISE</h3>
              <p className="text-slate-300 mt-1">
                {language === 'uz' 
                  ? 'Maxsus integratsiya, on-premise variant, SLA va support'
                  : 'Индивидуальная интеграция, on-premise вариант, SLA и поддержка'}
              </p>
            </div>
            <Button variant="secondary" onClick={() => handleSelectPlan('enterprise')}>
              {language === 'uz' ? "Bog'lanish" : 'Связаться'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-slate-500 space-y-2">
        <p>
          {language === 'uz' 
            ? "7 kun davomida to'lov olinmaydi. Istalgan vaqtda bekor qilishingiz mumkin."
            : '7 дней без оплаты. Вы можете отменить в любое время.'}
        </p>
        <p className="font-medium">
          {language === 'uz' 
            ? "Avval foydani ko'r. Keyin to'la."
            : 'Сначала увидьте пользу. Потом платите.'}
        </p>
      </div>
    </div>
  );
}
