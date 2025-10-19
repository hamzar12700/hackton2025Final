import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Activity, Calendar, Trash2, Heart, Droplet, Weight, Thermometer } from 'lucide-react';

interface Vital {
  id: string;
  recorded_date: string;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  blood_sugar: number | null;
  weight: number | null;
  temperature: number | null;
  heart_rate: number | null;
  notes: string;
}

export function VitalsList() {
  const { user } = useAuth();
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVitals();
  }, [user]);

  const loadVitals = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('vitals')
      .select('*')
      .eq('user_id', user.id)
      .order('recorded_date', { ascending: false });

    if (!error && data) {
      setVitals(data);
    }
    setLoading(false);
  };

  const deleteVital = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entry?')) return;

    await supabase.from('vitals').delete().eq('id', id);
    loadVitals();
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-cyan-500 border-t-transparent"></div>
        <p className="text-gray-600 mt-4">Loading vitals...</p>
      </div>
    );
  }

  if (vitals.length === 0) {
    return (
      <div className="text-center py-12">
        <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No vitals recorded yet</h3>
        <p className="text-gray-600">Add your first vitals entry to track your health</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Health Vitals</h2>

      <div className="space-y-4">
        {vitals.map((vital) => (
          <div
            key={vital.id}
            className="bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl p-5 border border-cyan-200 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-cyan-500 p-2 rounded-lg">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {new Date(vital.recorded_date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => deleteVital(vital.id)}
                className="text-red-500 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {vital.blood_pressure_systolic && vital.blood_pressure_diastolic && (
                <div className="bg-white rounded-lg p-3 border border-cyan-100">
                  <div className="flex items-center space-x-2 mb-1">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span className="text-xs font-medium text-gray-600">Blood Pressure</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {vital.blood_pressure_systolic}/{vital.blood_pressure_diastolic}
                  </p>
                  <p className="text-xs text-gray-500">mmHg</p>
                </div>
              )}

              {vital.blood_sugar && (
                <div className="bg-white rounded-lg p-3 border border-cyan-100">
                  <div className="flex items-center space-x-2 mb-1">
                    <Droplet className="w-4 h-4 text-blue-500" />
                    <span className="text-xs font-medium text-gray-600">Blood Sugar</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{vital.blood_sugar}</p>
                  <p className="text-xs text-gray-500">mg/dL</p>
                </div>
              )}

              {vital.weight && (
                <div className="bg-white rounded-lg p-3 border border-cyan-100">
                  <div className="flex items-center space-x-2 mb-1">
                    <Weight className="w-4 h-4 text-green-500" />
                    <span className="text-xs font-medium text-gray-600">Weight</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{vital.weight}</p>
                  <p className="text-xs text-gray-500">kg</p>
                </div>
              )}

              {vital.temperature && (
                <div className="bg-white rounded-lg p-3 border border-cyan-100">
                  <div className="flex items-center space-x-2 mb-1">
                    <Thermometer className="w-4 h-4 text-orange-500" />
                    <span className="text-xs font-medium text-gray-600">Temperature</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{vital.temperature}</p>
                  <p className="text-xs text-gray-500">°F</p>
                </div>
              )}

              {vital.heart_rate && (
                <div className="bg-white rounded-lg p-3 border border-cyan-100">
                  <div className="flex items-center space-x-2 mb-1">
                    <Activity className="w-4 h-4 text-pink-500" />
                    <span className="text-xs font-medium text-gray-600">Heart Rate</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{vital.heart_rate}</p>
                  <p className="text-xs text-gray-500">bpm</p>
                </div>
              )}
            </div>

            {vital.notes && (
              <div className="mt-4 p-3 bg-white rounded-lg border border-cyan-100">
                <p className="text-sm text-gray-700">{vital.notes}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
