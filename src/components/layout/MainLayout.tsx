import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import { Globe } from 'lucide-react';
import { Button } from '../ui/button';

export function MainLayout() {
  const { language, setLanguage } = useAuth();

  return (
    <div className="flex h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-end">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-slate-500" />
            <Button
              variant={language === 'uz' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setLanguage('uz')}
            >
              O'zbek
            </Button>
            <Button
              variant={language === 'ru' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setLanguage('ru')}
            >
              Русский
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
