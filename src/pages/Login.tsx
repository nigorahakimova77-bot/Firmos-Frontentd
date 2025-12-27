import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { t } from '../lib/translations';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Brain, AlertCircle } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, language, setLanguage } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(email, password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || t(language, 'common.error'));
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="w-12 h-12 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Firmos</h1>
          </div>
          <p className="text-slate-300">AI Business Intelligence Platform</p>
        </div>

        <Card className="bg-white/10 backdrop-blur border-slate-700">
          <CardHeader>
            <CardTitle className="text-white text-center">{t(language, 'auth.loginTitle')}</CardTitle>
            <CardDescription className="text-slate-300 text-center">
              {t(language, 'auth.login')}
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
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? t(language, 'common.loading') : t(language, 'auth.login')}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-slate-300">
                {t(language, 'auth.noAccount')}{' '}
                <Link to="/signup" className="text-blue-400 hover:underline">
                  {t(language, 'auth.startFreeTrial')}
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
