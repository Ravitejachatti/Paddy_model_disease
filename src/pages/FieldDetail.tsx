import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Droplet, Clock, Sprout, AlertTriangle, CheckCircle2, Volume2, Calendar } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { t } from '@agrii/shared/i18n';
import { getCurrentStage, getCurrentTasks } from '@agrii/shared/cropTemplates';
import { fetchOpenMeteo } from '@agrii/shared/weather';
import { calculateRisks } from '@agrii/shared/riskRules';
import { formatDate, calculateDaysAfterPlanting, speak, generateId } from '@agrii/shared/utils';
import type { WeatherData, RiskOut, Task } from '@agrii/shared/types';

export default function FieldDetail() {
  const { id } = useParams<{ id: string }>();
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const translate = t(state.language);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [risks, setRisks] = useState<RiskOut[]>([]);
  const [loading, setLoading] = useState(true);

  const field = state.fields.find(f => f.id === id);

  useEffect(() => {
    if (field) {
      loadWeatherAndRisks();
    }
  }, [field]);

  const loadWeatherAndRisks = async () => {
    if (!field) return;

    try {
      const weatherData = await fetchOpenMeteo(field.lat, field.lon);
      setWeather(weatherData);

      const { stage } = getCurrentStage(field.crop, field.sowingDate);
      const fieldRisks = calculateRisks(field.crop, weatherData.current, stage as any);
      setRisks(fieldRisks);
    } catch (error) {
      console.error('Failed to load weather and risks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleListen = (text: string) => {
    speak(text, state.language);
  };

  const toggleTask = (taskTitle: string) => {
    const existingTask = state.tasks.find(t => 
      t.fieldId === field?.id && t.title === taskTitle
    );

    if (existingTask) {
      dispatch({ type: 'TOGGLE_TASK', payload: existingTask.id });
    } else {
      // Create new task
      const newTask: Task = {
        id: generateId(),
        fieldId: field!.id,
        title: taskTitle,
        completed: false,
        dueDate: new Date().toISOString(),
        priority: 'medium'
      };
      
      dispatch({ 
        type: 'SET_STATE', 
        payload: { 
          tasks: [...state.tasks, newTask] 
        }
      });
    }
  };

  const getTaskStatus = (taskTitle: string) => {
    const task = state.tasks.find(t => 
      t.fieldId === field?.id && t.title === taskTitle
    );
    return task?.completed || false;
  };

  if (!field) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Field not found
        </h2>
        <button
          onClick={() => navigate('/')}
          className="btn-primary"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const { stage, daysAfterPlanting } = getCurrentStage(field.crop, field.sowingDate);
  const tasks = getCurrentTasks(field.crop, field.sowingDate);
  const getCropIcon = (crop: string) => {
    switch (crop) {
      case 'Paddy': return '🌾';
      case 'Chilli': return '🌶️';
      case 'Blackgram': return '🫘';
      default: return '🌱';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Fields</span>
        </button>

        <div className="card p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-4xl">{getCropIcon(field.crop)}</div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {translate(`crops.${field.crop.toLowerCase()}`)}
                </h1>
                <p className="text-gray-600">{field.seedType}</p>
                <p className="text-sm text-gray-500">{field.farmerName} • {field.address}</p>
              </div>
            </div>
            
            <button
              onClick={() => handleListen(`${translate(`crops.${field.crop.toLowerCase()}`)} field details. ${daysAfterPlanting} days after planting. Current stage: ${stage}. Area: ${field.areaHa} hectares.`)}
              className="btn-secondary flex items-center space-x-2"
            >
              <Volume2 className="h-5 w-5" />
              <span>{translate('actions.listen')}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Clock className="h-6 w-6 text-gray-500 mx-auto mb-1" />
              <div className="text-lg font-semibold text-gray-900">
                {daysAfterPlanting}
              </div>
              <div className="text-sm text-gray-500">
                {translate('field.daysAfterPlanting')}
              </div>
            </div>

            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Sprout className="h-6 w-6 text-gray-500 mx-auto mb-1" />
              <div className="text-lg font-semibold text-gray-900">
                {stage}
              </div>
              <div className="text-sm text-gray-500">
                {translate('field.stage')}
              </div>
            </div>

            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <MapPin className="h-6 w-6 text-gray-500 mx-auto mb-1" />
              <div className="text-lg font-semibold text-gray-900">
                {field.areaHa} ha
              </div>
              <div className="text-sm text-gray-500">
                {translate('field.area').split(' ')[0]}
              </div>
            </div>

            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Droplet className="h-6 w-6 text-gray-500 mx-auto mb-1" />
              <div className="text-lg font-semibold text-gray-900">
                {translate(`irrigation.${field.irrigation}`)}
              </div>
              <div className="text-sm text-gray-500">
                {translate('field.irrigation')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Today's Tasks */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {translate('tasks.todayTasks')}
            </h2>
            <button
              onClick={() => handleListen(`Today's tasks for ${translate(`crops.${field.crop.toLowerCase()}`)}: ${tasks.join(', ')}`)}
              className="text-gray-400 hover:text-blue-500"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          {tasks.length > 0 ? (
            <div className="space-y-3">
              {tasks.map((task, index) => {
                const isCompleted = getTaskStatus(task);
                return (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      isCompleted
                        ? 'bg-green-50 border-green-200'
                        : 'bg-gray-50 border-gray-200 hover:border-primary-300'
                    }`}
                    onClick={() => toggleTask(task)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        isCompleted ? 'bg-green-500' : 'bg-gray-300'
                      }`}>
                        {isCompleted && <CheckCircle2 className="h-4 w-4 text-white" />}
                      </div>
                      <span className={`text-lg ${
                        isCompleted ? 'text-green-700 line-through' : 'text-gray-900'
                      }`}>
                        {task}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              {translate('tasks.noTasks')}
            </p>
          )}
        </div>

        {/* Disease Risk */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {translate('risk.title')}
            </h2>
            <button
              onClick={() => {
                const riskTexts = risks.map(r => `${r.disease}: ${r.band} risk. ${r.tip}`);
                handleListen(`Disease risk assessment: ${riskTexts.join('. ')}`);
              }}
              className="text-gray-400 hover:text-blue-500"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading risk assessment...</p>
            </div>
          ) : risks.length > 0 ? (
            <div className="space-y-4">
              {risks.map((risk, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${
                    risk.band === 'High' ? 'bg-red-50 border-red-400' :
                    risk.band === 'Med' ? 'bg-amber-50 border-amber-400' :
                    'bg-green-50 border-green-400'
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className={`h-5 w-5 ${
                      risk.band === 'High' ? 'text-red-600' :
                      risk.band === 'Med' ? 'text-amber-600' :
                      'text-green-600'
                    }`} />
                    <h3 className="font-semibold text-gray-900">
                      {risk.disease}
                    </h3>
                    <span className={`risk-${risk.band.toLowerCase()}`}>
                      {translate(`risk.${risk.band.toLowerCase()}`)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {risk.tip}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              {translate('risk.noData')}
            </p>
          )}
        </div>
      </div>

      {/* Weather Card */}
      {weather && (
        <div className="card p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Current Weather Conditions
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-2xl font-bold text-gray-900">
                {Math.round(weather.current.tMax)}°C
              </div>
              <div className="text-sm text-gray-500">
                Max Temperature
              </div>
              <div className="text-xs text-gray-400">
                Min: {Math.round(weather.current.tMin)}°C
              </div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <div className="text-2xl font-bold text-gray-900">
                {weather.current.rh}%
              </div>
              <div className="text-sm text-gray-500">
                Humidity
              </div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <div className="text-2xl font-bold text-gray-900">
                {weather.current.rainProb}%
              </div>
              <div className="text-sm text-gray-500">
                Rain Probability
              </div>
            </div>
            
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <div className="text-2xl font-bold text-gray-900">
                {weather.current.wind} km/h
              </div>
              <div className="text-sm text-gray-500">
                Wind Speed
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}