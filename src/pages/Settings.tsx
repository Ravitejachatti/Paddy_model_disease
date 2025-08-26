import React from 'react';
import { Languages, Volume2, Trash2, Download, Globe, Smartphone } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { t } from '@agrii/shared/i18n';
import { speak } from '@agrii/shared/utils';

export default function Settings() {
  const { state, setLanguage, dispatch } = useApp();
  const translate = t(state.language);

  const handleListen = (text: string) => {
    speak(text, state.language);
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      localStorage.removeItem('agrii-state');
      dispatch({ 
        type: 'SET_STATE', 
        payload: { 
          fields: [], 
          weather: {}, 
          risks: {}, 
          tasks: [],
          lastSync: new Date().toISOString()
        } 
      });
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agrii-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const testTTS = () => {
    const testText = state.language === 'hi' 
      ? 'यह एक परीक्षण है। एग्री किसान ऐप आपकी फसलों की देखभाल में मदद करता है।'
      : 'This is a test. Agrii Farmer app helps you take care of your crops.';
    handleListen(testText);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {translate('navigation.settings')}
        </h1>
        <p className="text-gray-600">
          Customize your farming assistant experience
        </p>
      </div>

      {/* Language Settings */}
      <div className="card p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Languages className="h-6 w-6 text-primary-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            Language / भाषा
          </h2>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setLanguage('en')}
            className={`p-4 rounded-xl border-2 text-center transition-all ${
              state.language === 'en'
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mb-2">🇺🇸</div>
            <div className="font-medium">English</div>
          </button>
          
          <button
            onClick={() => setLanguage('hi')}
            className={`p-4 rounded-xl border-2 text-center transition-all ${
              state.language === 'hi'
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mb-2">🇮🇳</div>
            <div className="font-medium">हिन्दी</div>
          </button>
        </div>
      </div>

      {/* Audio Settings */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Volume2 className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              Audio Settings
            </h2>
          </div>
          <button
            onClick={testTTS}
            className="btn-secondary text-sm"
          >
            Test Voice
          </button>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="text-blue-500">ℹ️</div>
            <div>
              <h3 className="font-medium text-blue-900 mb-1">Voice Assistance</h3>
              <p className="text-blue-700 text-sm leading-relaxed">
                Click the 🔊 Listen button on any screen to hear content read aloud. 
                Voice assistance works in both English and Hindi based on your language setting.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* App Information */}
      <div className="card p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Smartphone className="h-6 w-6 text-primary-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            App Information
          </h2>
        </div>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-700">Version</span>
            <span className="text-gray-900 font-medium">1.0.0</span>
          </div>
          
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-700">Total Fields</span>
            <span className="text-gray-900 font-medium">{state.fields.length}</span>
          </div>
          
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-700">Total Tasks</span>
            <span className="text-gray-900 font-medium">{state.tasks.length}</span>
          </div>
          
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-700">Last Updated</span>
            <span className="text-gray-900 font-medium">
              {new Date(state.lastSync).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="card p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Globe className="h-6 w-6 text-primary-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            Data Management
          </h2>
        </div>
        
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <div className="text-green-500">🌱</div>
              <div>
                <h3 className="font-medium text-green-900 mb-1">Offline Ready</h3>
                <p className="text-green-700 text-sm leading-relaxed">
                  Your field data and recent weather information is stored locally 
                  for offline access. The app will sync with weather services when connected.
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={exportData}
              className="flex-1 btn-secondary flex items-center justify-center space-x-2"
            >
              <Download className="h-5 w-5" />
              <span>Export Data</span>
            </button>
            
            <button
              onClick={handleClearData}
              className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 font-semibold py-3 px-6 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <Trash2 className="h-5 w-5" />
              <span>Clear All Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Weather API Info */}
      <div className="card p-6">
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="text-purple-500">🌦️</div>
            <div>
              <h3 className="font-medium text-purple-900 mb-1">Weather Data</h3>
              <p className="text-purple-700 text-sm leading-relaxed">
                Weather information is provided by Open-Meteo, a free weather API.
                Data updates automatically when you have internet connection.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="card p-6 text-center">
        <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🌾</span>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Agrii Farmer
        </h3>
        <p className="text-gray-600 leading-relaxed">
          Smart farming assistant for disease risk assessment and crop management.
          Built with farmers in mind - simple, reliable, and always available.
        </p>
      </div>
    </div>
  );
}