import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, MapPin, Droplet, Thermometer, Wind, AlertTriangle, CheckCircle2, Clock, Sprout } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { t } from '@agrii/shared/i18n';
import { fetchOpenMeteo, formatTemperature, getWeatherIcon } from '@agrii/shared/weather';
import { getCurrentStage, getCurrentTasks } from '@agrii/shared/cropTemplates';
import { calculateRisks } from '@agrii/shared/riskRules';
import { formatDate, calculateDaysAfterPlanting, speak } from '@agrii/shared/utils';
import type { WeatherData, Field } from '@agrii/shared/types';

export default function Home() {
  const { state } = useApp();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const translate = t(state.language);

  // Load weather for the first field (demo)
  useEffect(() => {
    const loadWeather = async () => {
      if (state.fields.length > 0) {
        const firstField = state.fields[0];
        setLoading(true);
        try {
          const weatherData = await fetchOpenMeteo(firstField.lat, firstField.lon);
          setWeather(weatherData);
        } catch (error) {
          console.error('Failed to load weather:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadWeather();
  }, [state.fields]);

  const handleListen = (text: string) => {
    speak(text, state.language);
  };

  const getCropIcon = (crop: string) => {
    switch (crop) {
      case 'Paddy': return '🌾';
      case 'Chilli': return '🌶️';
      case 'Blackgram': return '🫘';
      default: return '🌱';
    }
  };

  const renderFieldCard = (field: Field) => {
    const { stage, daysAfterPlanting } = getCurrentStage(field.crop, field.sowingDate);
    const tasks = getCurrentTasks(field.crop, field.sowingDate);
    
    // Calculate risks if weather is available
    const risks = weather ? calculateRisks(field.crop, weather.current, stage as any) : [];
    const highestRisk = risks.reduce((max, risk) => 
      risk.score > max.score ? risk : max, 
      { score: 0, band: 'Low' as const }
    );

    return (
      <Link
        key={field.id}
        to={`/field/${field.id}`}
        className="field-card group"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="text-3xl">{getCropIcon(field.crop)}</div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                {translate(`crops.${field.crop.toLowerCase()}`)}
              </h3>
              <p className="text-sm text-gray-500">{field.seedType}</p>
            </div>
          </div>
          
          <button
            onClick={(e) => {
              e.preventDefault();
              handleListen(`${translate(`crops.${field.crop.toLowerCase()}`)} field. ${daysAfterPlanting} days after planting. Current stage: ${stage}`);
            }}
            className="text-gray-400 hover:text-blue-500 transition-colors"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 5.5A1.5 1.5 0 014.5 4H6a1 1 0 011 1v10a1 1 0 01-1 1H4.5A1.5 1.5 0 013 14.5v-9zM14 4h1.5A1.5 1.5 0 0117 5.5v9a1.5 1.5 0 01-1.5 1.5H14a1 1 0 01-1-1V5a1 1 0 011-1zm-4 2a2 2 0 012 2v4a2 2 0 01-2 2 2 2 0 01-2-2V8a2 2 0 012-2z" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">
              {daysAfterPlanting} {translate('field.daysAfterPlanting')}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Sprout className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">{stage}</span>
          </div>
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">{field.areaHa} ha</span>
          </div>
          <div className="flex items-center space-x-2">
            <Droplet className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">
              {translate(`irrigation.${field.irrigation}`)}
            </span>
          </div>
        </div>

        {/* Risk indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {risks.length > 0 && (
              <span className={`risk-${highestRisk.band.toLowerCase()}`}>
                <AlertTriangle className="h-3 w-3" />
                {translate(`risk.${highestRisk.band.toLowerCase()}`)}
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <CheckCircle2 className="h-4 w-4" />
            <span>{tasks.length} {translate('tasks.todayTasks').toLowerCase()}</span>
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {translate('navigation.home')}
        </h1>
        <p className="text-gray-600">
          Manage your crops with smart farming insights
        </p>
      </div>

      {/* Weather Summary */}
      {weather && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {translate('weather.today')}
            </h2>
            <button
              onClick={() => handleListen(`Today's weather: ${weather.current.tMin} to ${weather.current.tMax} degrees celsius. ${weather.current.rainProb} percent chance of rain.`)}
              className="text-gray-400 hover:text-blue-500"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 5.5A1.5 1.5 0 014.5 4H6a1 1 0 011 1v10a1 1 0 01-1 1H4.5A1.5 1.5 0 013 14.5v-9zM14 4h1.5A1.5 1.5 0 0117 5.5v9a1.5 1.5 0 01-1.5 1.5H14a1 1 0 01-1-1V5a1 1 0 011-1zm-4 2a2 2 0 012 2v4a2 2 0 01-2 2 2 2 0 01-2-2V8a2 2 0 012-2z" />
              </svg>
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <Thermometer className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {formatTemperature(weather.current.tMax)}
              </div>
              <div className="text-sm text-gray-500">
                {formatTemperature(weather.current.tMin)} min
              </div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <Droplet className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {weather.current.rh}%
              </div>
              <div className="text-sm text-gray-500">Humidity</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <div className="text-3xl mb-2">
                {getWeatherIcon(weather.current.rainProb, weather.current.tMax)}
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {weather.current.rainProb}%
              </div>
              <div className="text-sm text-gray-500">Rain chance</div>
            </div>
            
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <Wind className="h-8 w-8 text-orange-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {weather.current.wind}
              </div>
              <div className="text-sm text-gray-500">km/h</div>
            </div>
          </div>
        </div>
      )}

      {/* Fields Section */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">
          {translate('navigation.fields')} ({state.fields.length})
        </h2>
        <Link
          to="/add-field"
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>{translate('actions.addField')}</span>
        </Link>
      </div>

      {/* Fields Grid */}
      {state.fields.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {state.fields.map(renderFieldCard)}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No fields yet
          </h3>
          <p className="text-gray-600 mb-6">
            Add your first field to start monitoring crops and weather
          </p>
          <Link to="/add-field" className="btn-primary">
            {translate('actions.addField')}
          </Link>
        </div>
      )}

      {/* 7-Day Forecast */}
      {weather && weather.forecast.length > 1 && (
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {translate('weather.forecast')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-3">
            {weather.forecast.slice(0, 7).map((day, index) => (
              <div key={day.date} className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500 mb-1">
                  {index === 0 ? 'Today' : new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}
                </div>
                <div className="text-2xl mb-1">
                  {getWeatherIcon(day.rainProb, day.tMax)}
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  {formatTemperature(day.tMax)}
                </div>
                <div className="text-xs text-gray-500">
                  {formatTemperature(day.tMin)}
                </div>
                <div className="text-xs text-blue-600 mt-1">
                  {day.rainProb}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}