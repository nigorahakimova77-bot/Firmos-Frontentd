import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { t } from '../lib/translations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { 
  Settings as SettingsIcon, 
  User,
  Building,
  Globe,
  CreditCard,
} from 'lucide-react';

export function Settings() {
  const { user, language, setLanguage } = useAuth();
  const [_isUpdating, _setIsUpdating] = useState(false);

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case 'free_trial':
        return <Badge variant="secondary">{language === 'uz' ? 'Bepul sinov' : 'Бесплатная пробная'}</Badge>;
      case 'start':
        return <Badge variant="default">START - $39</Badge>;
      case 'grow':
        return <Badge className="bg-purple-500">GROW - $79</Badge>;
      case 'pro':
        return <Badge className="bg-orange-500">PRO - $149</Badge>;
      case 'enterprise':
        return <Badge className="bg-slate-800">ENTERPRISE</Badge>;
      default:
        return <Badge variant="outline">{plan}</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-slate-600" />
          {t(language, 'nav.settings')}
        </h1>
        <p className="text-slate-500 mt-1">
          {language === 'uz' ? 'Hisobingiz sozlamalari' : 'Настройки вашего аккаунта'}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            {language === 'uz' ? 'Profil' : 'Профиль'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t(language, 'auth.fullName')}</Label>
              <Input value={user?.full_name || ''} disabled />
            </div>
            <div className="space-y-2">
              <Label>{t(language, 'auth.email')}</Label>
              <Input value={user?.email || ''} disabled />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            {language === 'uz' ? 'Kompaniya' : 'Компания'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t(language, 'auth.companyName')}</Label>
            <Input value={user?.company_name || ''} disabled />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            {language === 'uz' ? 'Til' : 'Язык'}
          </CardTitle>
          <CardDescription>
            {language === 'uz' ? 'Interfeys tilini tanlang' : 'Выберите язык интерфейса'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button
              variant={language === 'uz' ? 'default' : 'outline'}
              onClick={() => setLanguage('uz')}
              className="flex-1"
            >
              O'zbek tili
            </Button>
            <Button
              variant={language === 'ru' ? 'default' : 'outline'}
              onClick={() => setLanguage('ru')}
              className="flex-1"
            >
              Русский язык
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            {language === 'uz' ? 'Obuna' : 'Подписка'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div>
              <p className="font-medium">{language === 'uz' ? 'Joriy tarif' : 'Текущий тариф'}</p>
              <div className="mt-1">{getPlanBadge(user?.subscription_plan || 'free_trial')}</div>
            </div>
            {user?.subscription_plan === 'free_trial' && user?.trial_days_left !== undefined && (
              <div className="text-right">
                <p className="text-sm text-slate-500">{t(language, 'pricing.trialDaysLeft')}</p>
                <p className={`text-2xl font-bold ${user.trial_days_left <= 2 ? 'text-red-600' : 'text-orange-600'}`}>
                  {user.trial_days_left} {t(language, 'common.days')}
                </p>
              </div>
            )}
          </div>
          
          {user?.subscription_plan === 'free_trial' && (
            <Button className="w-full" asChild>
              <a href="/pricing">{t(language, 'pricing.upgrade')}</a>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
