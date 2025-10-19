import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Heart, LogOut, Plus, FileText, Activity, Calendar, Languages } from 'lucide-react';
import { UploadReport } from './UploadReport';
import { AddVitals } from './AddVitals';
import { ReportsList } from './ReportsList';
import { VitalsList } from './VitalsList';
import { Timeline } from './Timeline';
import { getText } from '../lib/language';

type View = 'reports' | 'vitals' | 'timeline' | 'upload' | 'add-vitals';

export function Dashboard() {
  const { user, signOut, language, setLanguage } = useAuth();
  const [view, setView] = useState<View>('timeline');
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user?.id)
      .maybeSingle();

    setProfile(data);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-teal-500 p-2 rounded-xl">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">HealthMate</h1>
                <p className="text-xs text-gray-600">Sehat ka Smart Dost</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition px-3 py-2 rounded-lg hover:bg-gray-100"
              >
                <Languages className="w-5 h-5" />
                <span className="hidden sm:inline text-sm font-medium">
                  {language === 'en' ? 'اردو' : 'English'}
                </span>
              </button>
              
              <span className="text-sm text-gray-700 hidden sm:block">
                {profile?.full_name || user?.email}
              </span>
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition px-3 py-2 rounded-lg hover:bg-gray-100"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">{getText(language, 'signOut')}</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-8">
          <button
            onClick={() => setView('timeline')}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-xl font-medium transition ${
              view === 'timeline'
                ? 'bg-teal-500 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span>{getText(language, 'timeline')}</span>
          </button>

          <button
            onClick={() => setView('reports')}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-xl font-medium transition ${
              view === 'reports'
                ? 'bg-teal-500 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span>{getText(language, 'reports')}</span>
          </button>

          <button
            onClick={() => setView('vitals')}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-xl font-medium transition ${
              view === 'vitals'
                ? 'bg-teal-500 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Activity className="w-5 h-5" />
            <span>{getText(language, 'vitals')}</span>
          </button>
        </div>

        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setView('upload')}
            className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-medium px-6 py-3 rounded-xl transition flex items-center justify-center space-x-2 shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>{getText(language, 'uploadReport')}</span>
          </button>

          <button
            onClick={() => setView('add-vitals')}
            className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white font-medium px-6 py-3 rounded-xl transition flex items-center justify-center space-x-2 shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>{getText(language, 'addVitals')}</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
          {view === 'timeline' && <Timeline />}
          {view === 'reports' && <ReportsList />}
          {view === 'vitals' && <VitalsList />}
          {view === 'upload' && <UploadReport onComplete={() => setView('reports')} />}
          {view === 'add-vitals' && <AddVitals onComplete={() => setView('vitals')} />}
        </div>

        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm text-amber-900 text-center">
            <strong>Disclaimer:</strong> {getText(language, 'disclaimer')}
          </p>
          <p className="text-xs text-amber-800 text-center mt-1">
            {getText(language, 'disclaimerUrdu')}
          </p>
        </div>
      </div>
    </div>
  );
}
