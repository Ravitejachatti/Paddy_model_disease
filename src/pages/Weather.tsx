import React, { useState, useEffect } from 'react';
import { Thermometer, Droplet, Wind, CloudRain, Sun, Volume2, RefreshCw, Calendar } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { t } from '@agrii/shared/i18n';
import { fetchOpenMeteo, getWeatherIcon, formatTemperature } from '@agrii/shared/weather';
import { speak } from '@agrii/shared/utils';
import type { WeatherData } from '@agrii/shared/types';

export default function Weather() {
  const { state } = useApp();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lon: number; name: string } | null>(null);
  const translate = t(state.language);

  // Get locations from fields
  const fieldLocations = state.fields.map(field => ({
    lat: field.lat,
    lon: field.lon,
    name: `${field.address} (${translate(`crops.${field.crop.toLowerCase()}`)})`
  }));

  useEffect(() => {
    if (fieldLocations.length > 0 && !selectedLocation) {
      setSelectedLocation(fieldLocations[0]);
    }
  }, [fieldLocations]);

  useEffect(() => {
    if (selectedLocation) {
      loadWeather();
    }
  }, [selectedLocation]);

  const loadWeather = async () => {
    if (!selectedLocation) return;

    setLoading(true);
    setError(null);

    try {
      const weatherData = await fetchOpenMeteo(selectedLocation.lat, selectedLocation.lon);
      setWeather(weatherData);
    } catch (err) {
      setError('Failed to load weather data. Please try again.');
      console.error('Weather loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleListen = (text: string) => {
    speak(text, state.language);
  };

  const getWeatherAdvice = () => {
    if (!weather) return [];

    const advice = [];
    const current = weather.current;
    const tomorrow = weather.forecast[1];

    // Temperature advice
    if (current.tMax > 35) {
      advice.push({
        icon: '🌡️',
        text: 'Very hot today - irrigate early morning or evening to avoid heat stress',
        type: 'warning'
      });
    }

    // Rain advice
    if (current.rainProb > 70) {
      advice.push({
        icon: '🌧️',
        text: 'High chance of rain - delay spraying operations',
        type: 'info'
      });
    } else if (tomorrow && tomorrow.rainProb > 70) {
      advice.push({
        icon: '☔',
        text: 'Rain expected tomorrow - complete field work today',
        type: 'warning'
      });
    }

    // Wind advice  
    if (current.wind > 20) {
      advice.push({
        icon: '💨',
        text: 'Strong winds - avoid spraying pesticides or fertilizers',
        type: 'warning'
      });
    }

    // Humidity advice
    if (current.rh > 85) {
      advice.push({
        icon: '💧',
        text: 'High humidity - monitor for fungal diseases',
        type: 'info'
      });
    }

    return advice;
  };

  if (fieldLocations.length === 0) {
    return (
      <div className="text-center py-12">
        <CloudRain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          No Fields Added
        </h2>
        <p className="text-gray-600">
          Add fields to view weather information for your crops
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {translate('weather.today')}
          </h1>
          <p className="text-gray-600">Weather conditions and farming advice</p>
        </div>
        
        <button
          onClick={loadWeather}
          disabled={loading}
          className="btn-secondary flex items-center space-x-2"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Location Selector */}
      {fieldLocations.length > 1 && (
        <div className="card p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Field Location
          </label>
          <select
            value={selectedLocation ? `${selectedLocation.lat},${selectedLocation.lon}` : ''}
            onChange={(e) => {
              const [lat, lon] = e.target.value.split(',').map(Number);
              const location = fieldLocations.find(l => l.lat === lat && l.lon === lon);
              setSelectedLocation(location || null);
            }}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {fieldLocations.map((location, index) => (
              <option key={index} value={`${location.lat},${location.lon}`}>
                {location.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading weather data...</p>
        </div>
      )}

      {error && (
        <div className="card p-6 border-red-200 bg-red-50">
          <div className="flex items-center space-x-3">
            <div className="text-red-500">⚠️</div>
            <div>
              <h3 className="font-semibold text-red-900">Weather Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {weather && !loading && (
        <>
          {/* Current Weather */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-900">
                Current Conditions
              </h2>
              <button
                onClick={() => handleListen(`Current weather: ${weather.current.tMax} degrees maximum, ${weather.current.tMin} degrees minimum, ${weather.current.rh} percent humidity, ${weather.current.rainProb} percent chance of rain, wind speed ${weather.current.wind} kilometers per hour`)}
                className="text-gray-400 hover:text-blue-500"
              >
                <Volume2 className="h-6 w-6" />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl">
                <Thermometer className="h-10 w-10 text-orange-500 mx-auto mb-3" />
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {formatTemperature(weather.current.tMax)}
                </div>
                <div className="text-lg text-gray-600 mb-1">
                  {formatTemperature(weather.current.tMin)} min
                </div>
                <div className="text-sm text-gray-500">Temperature</div>
              </div>

              <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl">
                <Droplet className="h-10 w-10 text-blue-500 mx-auto mb-3" />
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {weather.current.rh}%
                </div>
                <div className="text-sm text-gray-500">Humidity</div>
              </div>

              <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl">
                <div className="text-4xl mb-3">
                  {getWeatherIcon(weather.current.rainProb, weather.current.tMax)}
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {weather.current.rainProb}%
                </div>
                <div className="text-sm text-gray-500">Rain Chance</div>
              </div>

              <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl">
                <Wind className="h-10 w-10 text-green-500 mx-auto mb-3" />
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {weather.current.wind}
                </div>
                <div className="text-sm text-gray-500">km/h wind</div>
              </div>
            </div>
          </div>

          {/* Weather Advice */}
          {getWeatherAdvice().length > 0 && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  Farming Advice
                </h3>
                <button
                  onClick={() => handleListen(`Farming advice based on current weather: ${getWeatherAdvice().map(a => a.text).join('. ')}`)}
                  className="text-gray-400 hover:text-blue-500"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-3">
                {getWeatherAdvice().map((advice, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-l-4 ${
                      advice.type === 'warning' 
                        ? 'bg-amber-50 border-amber-400 text-amber-800'
                        : 'bg-blue-50 border-blue-400 text-blue-800'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{advice.icon}</span>
                      <span className="text-lg leading-relaxed">{advice.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7-Day Forecast */}
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">
              7-Day Forecast
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-3">
              {weather.forecast.slice(0, 7).map((day, index) => (
                <div key={day.date} className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="text-sm font-medium text-gray-600 mb-2">
                    {index === 0 ? 'Today' : 
                     index === 1 ? 'Tomorrow' :
                     new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}
                  </div>
                  
                  <div className="text-3xl mb-2">
                    {getWeatherIcon(day.rainProb, day.tMax)}
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-lg font-semibold text-gray-900">
                      {formatTemperature(day.tMax)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatTemperature(day.tMin)}
                    </div>
                    <div className="text-sm text-blue-600 font-medium">
                      {day.rainProb}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hourly Today */}
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">
              Today's Hourly Forecast
            </h3>
            
            <div className="overflow-x-auto">
               <div className="flex space-x-4 pb-2 pr-2" style={{ width: 'max-content' }}>
                {Array.from({ length: 24 }, (_, hour) => (
                  <div key={hour} className="text-center p-3 bg-gray-50 rounded-lg min-w-[80px]">
                    <div className="text-sm font-medium text-gray-600 mb-2">
                      {hour.toString().padStart(2, '0')}:00
                    </div>
                    <div className="text-2xl mb-2">
                      {hour < 6 || hour > 18 ? '🌙' : getWeatherIcon(weather.current.rainProb, weather.current.tMax)}
                    </div>
                    <div className="text-sm font-semibold text-gray-900">
                      {formatTemperature(weather.current.tMin + (weather.current.tMax - weather.current.tMin) * Math.sin((hour - 6) * Math.PI / 12))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}