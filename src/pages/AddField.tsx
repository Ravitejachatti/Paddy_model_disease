import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Crop, Droplet, Mountain, Calendar, ArrowLeft, MapPinIcon } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { t } from '@agrii/shared/i18n';
import type { CropKind, Soil, Irrigation } from '@agrii/shared/types';

export default function AddField() {
  const { state, addField } = useApp();
  const navigate = useNavigate();
  const translate = t(state.language);

  const [formData, setFormData] = useState({
    farmerName: '',
    crop: '' as CropKind,
    seedType: '',
    soil: '' as Soil,
    address: '',
    lat: 0,
    lon: 0,
    areaHa: 1,
    irrigation: '' as Irrigation,
    sowingDate: new Date().toISOString().split('T')[0],
  });

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const crops: { value: CropKind; label: string; icon: string }[] = [
    { value: 'Paddy', label: translate('crops.paddy'), icon: '🌾' },
    { value: 'Chilli', label: translate('crops.chilli'), icon: '🌶️' },
    { value: 'Blackgram', label: translate('crops.blackgram'), icon: '🫘' },
  ];

  const soils: { value: Soil; label: string }[] = [
    { value: 'Sandy', label: translate('soil.Sandy') },
    { value: 'Loamy', label: translate('soil.Loamy') },
    { value: 'Clay', label: translate('soil.Clay') },
    { value: 'Silty', label: translate('soil.Silty') },
    { value: 'Peaty', label: translate('soil.Peaty') },
    { value: 'Chalky', label: translate('soil.Chalky') },
  ];

  const irrigations: { value: Irrigation; label: string; icon: string }[] = [
    { value: 'rainfed', label: translate('irrigation.rainfed'), icon: '🌧️' },
    { value: 'canal', label: translate('irrigation.canal'), icon: '🏞️' },
    { value: 'bore', label: translate('irrigation.bore'), icon: '🏗️' },
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getLocation = () => {
    setLoading(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          }));
          setLoading(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          // Default to demo coordinates (Maharashtra, India)
          setFormData(prev => ({
            ...prev,
            lat: 19.0760,
            lon: 72.8777,
          }));
          setLoading(false);
        }
      );
    } else {
      // Default coordinates
      setFormData(prev => ({
        ...prev,
        lat: 19.0760,
        lon: 72.8777,
      }));
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (formData.crop && formData.soil && formData.irrigation && formData.farmerName) {
      addField(formData);
      navigate('/');
    }
  };

  const canProceedStep1 = formData.crop && formData.seedType && formData.soil && formData.areaHa > 0 && formData.irrigation;
  const canSubmit = canProceedStep1 && formData.farmerName && formData.address && formData.lat && formData.lon;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => step > 1 ? setStep(1) : navigate('/')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>{step > 1 ? 'Previous Step' : 'Back to Home'}</span>
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {translate('actions.addField')}
        </h1>
        
        {/* Progress indicator */}
        <div className="flex items-center space-x-4 mb-8">
          <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
            step >= 1 ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-500'
          }`}>
            1
          </div>
          <div className={`h-1 flex-1 ${step >= 2 ? 'bg-primary-500' : 'bg-gray-200'}`} />
          <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
            step >= 2 ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-500'
          }`}>
            2
          </div>
        </div>
      </div>

      <div className="card p-8">
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Field Information
            </h2>

            {/* Crop Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {translate('field.crop')} *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {crops.map(crop => (
                  <button
                    key={crop.value}
                    onClick={() => handleInputChange('crop', crop.value)}
                     className={`p-4 sm:p-5 min-h-[64px] border-2 rounded-xl text-center transition-all ${
                      formData.crop === crop.value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-3xl mb-2">{crop.icon}</div>
                    <div className="font-medium">{crop.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Seed Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {translate('field.seedType')}
              </label>
              <input
                type="text"
                value={formData.seedType}
                onChange={(e) => handleInputChange('seedType', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="e.g., IR64, Basmati 370"
              />
            </div>

            {/* Soil Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {translate('field.soil')} *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {soils.map(soil => (
                  <button
                    key={soil.value}
                    onClick={() => handleInputChange('soil', soil.value)}
                    className={`p-3 border-2 rounded-lg text-center transition-all ${
                      formData.soil === soil.value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Mountain className="h-6 w-6 mx-auto mb-1 text-gray-600" />
                    <div className="text-sm font-medium">{soil.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Area */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {translate('field.area')} *
              </label>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleInputChange('areaHa', Math.max(0.1, formData.areaHa - 0.5))}
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center"
                >
                  -
                </button>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={formData.areaHa}
                  onChange={(e) => handleInputChange('areaHa', parseFloat(e.target.value))}
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-center"
                />
                <button
                  onClick={() => handleInputChange('areaHa', formData.areaHa + 0.5)}
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            {/* Irrigation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {translate('field.irrigation')} *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {irrigations.map(irrigation => (
                  <button
                    key={irrigation.value}
                    onClick={() => handleInputChange('irrigation', irrigation.value)}
                     className={`p-4 sm:p-5 min-h-[64px] border-2 rounded-xl text-center transition-all ${
                      formData.irrigation === irrigation.value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-3xl mb-2">{irrigation.icon}</div>
                    <div className="font-medium">{irrigation.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue to Location
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Location & Details
            </h2>

            {/* Farmer Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Farmer Name *
              </label>
              <input
                type="text"
                value={formData.farmerName}
                onChange={(e) => handleInputChange('farmerName', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter farmer name"
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {translate('field.address')} *
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Village, District, State"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location Coordinates *
              </label>
              <div className="flex space-x-3">
                <input
                  type="number"
                  step="0.000001"
                  value={formData.lat}
                  onChange={(e) => handleInputChange('lat', parseFloat(e.target.value))}
                  placeholder="Latitude"
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <input
                  type="number"
                  step="0.000001"
                  value={formData.lon}
                  onChange={(e) => handleInputChange('lon', parseFloat(e.target.value))}
                  placeholder="Longitude"
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <button
                  onClick={getLocation}
                  disabled={loading}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <MapPinIcon className="h-5 w-5" />
                  {loading ? 'Getting...' : 'Get Location'}
                </button>
              </div>
            </div>

            {/* Sowing Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {translate('field.sowingDate')} *
              </label>
              <input
                type="date"
                value={formData.sowingDate}
                onChange={(e) => handleInputChange('sowingDate', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {translate('actions.save')} Field
            </button>
          </div>
        )}
      </div>
    </div>
  );
}