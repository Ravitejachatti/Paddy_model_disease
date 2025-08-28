import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, MapPin, CloudRain, Settings, Volume2, Languages } from 'lucide-react';

// extension-less imports in TS/Vite
import { useApp } from '../contexts/AppContext';
import { t } from '../shared/i18n';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { state, setLanguage } = useApp();
  const location = useLocation();
  const translate = t(state.language); // t(lang) -> (key)=>string

  const toggleLanguage = () => {
    setLanguage(state.language === 'en' ? 'hi' : 'en');
  };

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/',        icon: Home,      label: translate('navigation.home') },
    { path: '/weather', icon: CloudRain, label: translate('navigation.weather') },
    { path: '/settings',icon: Settings,  label: translate('navigation.settings') }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {translate('app.title')}
                </h1>
                <p className="text-sm text-gray-500 hidden sm:block">
                  {translate('app.subtitle')}
                </p>
              </div>
            </Link>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <Languages className="h-4 w-4" />
                <span className="text-sm font-medium">
                  {state.language.toUpperCase()}
                </span>
              </button>

              {/* Listen Button */}
              <button
                onClick={() => {
                  if ('speechSynthesis' in window) {
                    const u = new SpeechSynthesisUtterance(
                      `${translate('app.title')} - ${translate('app.subtitle')}`
                    );
                    u.lang = state.language === 'hi' ? 'hi-IN' : 'en-IN';
                    window.speechSynthesis.cancel();
                    window.speechSynthesis.speak(u);
                  }
                }}
                className="flex items-center space-x-1 px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
              >
                <Volume2 className="h-4 w-4" />
                <span className="text-sm font-medium hidden sm:inline">
                  {translate('actions.listen')}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar (desktop) */}
      <aside
        className="hidden lg:block fixed left-0 top-16 bottom-0 w-64 bg-white shadow-sm border-r border-gray-100 overflow-y-auto"
        // NOTE: top-16 == header height; w-64 == 16rem
      >
        <nav className="p-6">
          <div className="space-y-2">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive(path)
                    ? 'bg-primary-50 text-primary-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </nav>
      </aside>

      {/* Content wrapper with left padding on desktop
         - lg:pl-64 reserves 16rem so content doesn't sit under the fixed sidebar */}
      <div className="lg:pl-64">
        <main className="with-bottom-nav max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
          <div className="animate-fade-in">{children}</div>
        </main>
      </div>

      {/* Bottom Navigation (mobile) */}
       <nav
  className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 lg:hidden"
   style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
 >
        <div className="flex justify-around items-center py-2">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center px-3 py-2 min-w-[60px] ${
                isActive(path)
                  ? 'text-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs mt-1 font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}