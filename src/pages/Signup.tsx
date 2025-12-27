import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { t } from '../lib/translations';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Brain, AlertCircle, CheckCircle } from 'lucide-react';

export function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signup, language, setLanguage } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await signup({
      email,
      password,
      full_name: fullName,
      company_name: companyName,
      preferred_language: language,
    });

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || t(language, 'common.error'));
    }
    setIsLoading(false);
  };

  const benefits = language === 'uz' 
    ? [
        'Sales Agent - zakazlar va mijozlar tahlili',
        'Cashflow Brain - pul oqimi nazorati',
        'Marketing Agent - kampaniyalar ROI',
        'Tax Optimizer - soliq optimizatsiyasi',
        'Compliance Agent - yuridik xavflar',
        'Cybersecurity Agent - xavfsizlik monitoring',
      ]
    : [
        'Sales Agent - анализ заказов и клиентов',
        'Cashflow Brain - контроль денежного потока',
        'Marketing Agent - ROI кампаний',
        'Tax Optimizer - оптимизация налогов',
        'Compliance Agent - юридические риски',
        'Cybersecurity Agent - мониторинг безопасности',
      ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8">
        <div className="hidden md:flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-6">
            <Brain className="w-12 h-12 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Firmos</h1>
          </div>
          <h2 className="text-2xl font-semibold text-white mb-4">
            {t(language, 'auth.signupTitle')}
          </h2>
          <p className="text-slate-300 mb-6">{t(language, 'auth.trialInfo')}</p>
          
          <ul className="space-y-3">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-center gap-3 text-slate-200">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <p className="mt-8 text-sm text-slate-400">
            {t(language, 'auth.trialNoPayment')}
          </p>
        </div>

        <Card className="bg-white/10 backdrop-blur border-slate-700">
          <CardHeader>
            <CardTitle className="text-white text-center">{t(language, 'auth.startFreeTrial')}</CardTitle>
            <CardDescription className="text-slate-300 text-center">
              {t(language, 'auth.trialInfo')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-slate-200">{t(language, 'auth.fullName')}</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={language === 'uz' ? "Ismingiz" : "Ваше имя"}
                  required
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyName" className="text-slate-200">{t(language, 'auth.companyName')}</Label>
                <Input
                  id="companyName"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder={language === 'uz' ? "Kompaniya nomi" : "Название компании"}
                  required
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-200">{t(language, 'auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  required
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-200">{t(language, 'auth.password')}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  required
                  minLength={6}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? t(language, 'common.loading') : t(language, 'auth.startFreeTrial')}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-slate-300">
                {t(language, 'auth.hasAccount')}{' '}
                <Link to="/login" className="text-blue-400 hover:underline">
                  {t(language, 'auth.login')}
                </Link>
              </p>
            </div>

            <div className="mt-4 flex justify-center gap-2">
              <Button
                variant={language === 'uz' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('uz')}
                className={language !== 'uz' ? 'border-slate-600 text-slate-300' : ''}
              >
                O'zbek
              </Button>
              <Button
                variant={language === 'ru' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('ru')}
                className={language !== 'ru' ? 'border-slate-600 text-slate-300' : ''}
              >
                Русский
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
