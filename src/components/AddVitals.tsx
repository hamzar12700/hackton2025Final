import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Loader2, Activity, CheckCircle } from 'lucide-react';

interface AddVitalsProps {
  onComplete: () => void;
}

export function AddVitals({ onComplete }: AddVitalsProps) {
  const { user, language } = useAuth();
  const [recordedDate, setRecordedDate] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [bloodSugar, setBloodSugar] = useState('');
  const [weight, setWeight] = useState('');
  const [temperature, setTemperature] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      const { error: insertError } = await supabase.from('vitals').insert({
        user_id: user.id,
        recorded_date: recordedDate,
        blood_pressure_systolic: systolic ? parseInt(systolic) : null,
        blood_pressure_diastolic: diastolic ? parseInt(diastolic) : null,
        blood_sugar: bloodSugar ? parseFloat(bloodSugar) : null,
        weight: weight ? parseFloat(weight) : null,
        temperature: temperature ? parseFloat(temperature) : null,
        heart_rate: heartRate ? parseInt(heartRate) : null,
        notes,
      });

      if (insertError) throw insertError;

      setSuccess(true);
      setTimeout(() => {
        onComplete();
      }, 1000);
    } catch (err: any) {
      setError(err.message || (language === 'en' ? 'Failed to add vitals' : 'Vitals add karne mein fail'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'en' ? 'Vitals Added Successfully!' : 'Vitals Successfully Add!'}
        </h2>
        <p className="text-gray-600">
          {language === 'en' ? 'Your vitals have been saved to your health record.' : 'Aapke vitals health record mein save ho gaye.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {language === 'en' ? 'Add Vitals' : 'Vitals Add Karo'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
{language === 'en' ? 'Date' : 'Date'} <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={recordedDate}
            onChange={(e) => setRecordedDate(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
{language === 'en' ? 'Blood Pressure - Systolic' : 'Blood Pressure - Systolic'}
            </label>
            <input
              type="number"
              value={systolic}
              onChange={(e) => setSystolic(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
placeholder={language === 'en' ? 'e.g., 120' : 'maslan, 120'}
              min="0"
              max="300"
            />
            <p className="text-xs text-gray-500 mt-1">{language === 'en' ? 'Top number (mmHg)' : 'Top number (mmHg)'}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
{language === 'en' ? 'Blood Pressure - Diastolic' : 'Blood Pressure - Diastolic'}
            </label>
            <input
              type="number"
              value={diastolic}
              onChange={(e) => setDiastolic(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
placeholder={language === 'en' ? 'e.g., 80' : 'maslan, 80'}
              min="0"
              max="200"
            />
            <p className="text-xs text-gray-500 mt-1">{language === 'en' ? 'Bottom number (mmHg)' : 'Bottom number (mmHg)'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
{language === 'en' ? 'Blood Sugar' : 'Blood Sugar'}
            </label>
            <input
              type="number"
              step="0.1"
              value={bloodSugar}
              onChange={(e) => setBloodSugar(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
placeholder={language === 'en' ? 'e.g., 95' : 'maslan, 95'}
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">mg/dL</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
{language === 'en' ? 'Weight' : 'Weight'}
            </label>
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
placeholder={language === 'en' ? 'e.g., 70' : 'maslan, 70'}
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">kg</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
{language === 'en' ? 'Temperature' : 'Temperature'}
            </label>
            <input
              type="number"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
placeholder={language === 'en' ? 'e.g., 98.6' : 'maslan, 98.6'}
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">°F</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
{language === 'en' ? 'Heart Rate' : 'Heart Rate'}
            </label>
            <input
              type="number"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
placeholder={language === 'en' ? 'e.g., 72' : 'maslan, 72'}
              min="0"
              max="300"
            />
            <p className="text-xs text-gray-500 mt-1">bpm</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
{language === 'en' ? 'Notes (Optional)' : 'Notes (Optional)'}
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
            rows={3}
placeholder={language === 'en' ? 'Any additional notes...' : 'Koi additional notes...'}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-medium py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{language === 'en' ? 'Saving...' : 'Save kar raha hai...'}</span>
            </>
          ) : (
            <>
              <Activity className="w-5 h-5" />
              <span>{language === 'en' ? 'Save Vitals' : 'Vitals Save Karo'}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
