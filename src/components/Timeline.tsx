import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { FileText, Activity, Calendar, Sparkles } from 'lucide-react';

interface TimelineItem {
  id: string;
  type: 'report' | 'vital';
  date: string;
  title?: string;
  report_type?: string;
  data?: any;
}

export function Timeline() {
  const { user, language } = useAuth();
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimeline();
  }, [user]);

  const loadTimeline = async () => {
    if (!user) return;

    setLoading(true);

    const [reportsResult, vitalsResult] = await Promise.all([
      supabase
        .from('medical_reports')
        .select('*')
        .eq('user_id', user.id)
        .order('report_date', { ascending: false }),
      supabase
        .from('vitals')
        .select('*')
        .eq('user_id', user.id)
        .order('recorded_date', { ascending: false }),
    ]);

    const timelineItems: TimelineItem[] = [];

    if (reportsResult.data) {
      reportsResult.data.forEach((report) => {
        timelineItems.push({
          id: report.id,
          type: 'report',
          date: report.report_date,
          title: report.title,
          report_type: report.report_type,
          data: report,
        });
      });
    }

    if (vitalsResult.data) {
      vitalsResult.data.forEach((vital) => {
        timelineItems.push({
          id: vital.id,
          type: 'vital',
          date: vital.recorded_date,
          data: vital,
        });
      });
    }

    timelineItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setItems(timelineItems);
    setLoading(false);
  };

  const getReportTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      lab_test: 'Lab Test',
      prescription: 'Prescription',
      scan: 'Scan',
      other: 'Other',
    };
    return labels[type] || type;
  };

  const getReportTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      lab_test: 'bg-blue-500',
      prescription: 'bg-green-500',
      scan: 'bg-purple-500',
      other: 'bg-gray-500',
    };
    return colors[type] || colors.other;
  };

  const formatVitalsData = (vital: any) => {
    const parts = [];
    if (vital.blood_pressure_systolic && vital.blood_pressure_diastolic) {
      parts.push(`BP: ${vital.blood_pressure_systolic}/${vital.blood_pressure_diastolic}`);
    }
    if (vital.blood_sugar) parts.push(`Sugar: ${vital.blood_sugar}`);
    if (vital.weight) parts.push(`Weight: ${vital.weight}kg`);
    if (vital.heart_rate) parts.push(`HR: ${vital.heart_rate}bpm`);
    return parts.join(' • ');
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-500 border-t-transparent"></div>
        <p className="text-gray-600 mt-4">{language === 'en' ? 'Loading timeline...' : 'Timeline load kar raha hai...'}</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">{language === 'en' ? 'No health data yet' : 'Abhi tak koi health data nahi'}</h3>
        <p className="text-gray-600">{language === 'en' ? 'Upload reports or add vitals to see your health timeline' : 'Health timeline dekhne ke liye reports upload karo ya vitals add karo'}</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">{language === 'en' ? 'Health Timeline' : 'Health Timeline'}</h2>

      <div className="relative">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-teal-300 via-cyan-300 to-teal-300"></div>

        <div className="space-y-8">
          {items.map((item) => (
            <div key={item.id} className="relative flex items-start space-x-6">
              <div className={`relative z-10 flex-shrink-0 w-16 h-16 rounded-full ${
                item.type === 'report' ? 'bg-teal-500' : 'bg-cyan-500'
              } flex items-center justify-center shadow-lg`}>
                {item.type === 'report' ? (
                  <FileText className="w-8 h-8 text-white" />
                ) : (
                  <Activity className="w-8 h-8 text-white" />
                )}
              </div>

              <div className="flex-1 bg-white rounded-xl p-5 shadow-md border border-gray-100 hover:shadow-lg transition">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">
                      {new Date(item.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>

                    {item.type === 'report' ? (
                      <>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium text-white ${
                          getReportTypeColor(item.report_type || 'other')
                        }`}>
                          {getReportTypeLabel(item.report_type || 'other')}
                        </span>
                      </>
                    ) : (
                      <>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Vitals Recorded</h3>
                        <p className="text-sm text-gray-700">{formatVitalsData(item.data)}</p>
                        {item.data.notes && (
                          <p className="text-sm text-gray-600 mt-2 italic">"{item.data.notes}"</p>
                        )}
                      </>
                    )}
                  </div>

                  {item.type === 'report' && (
                    <Sparkles className="w-5 h-5 text-teal-500" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="relative flex items-center space-x-6 mt-8">
            <div className="relative z-10 flex-shrink-0 w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-cyan-400 flex items-center justify-center shadow-lg">
              <Calendar className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-5 border-2 border-teal-200">
              <p className="text-center text-gray-700 font-medium">
                Start of your health journey with HealthMate
              </p>
              <p className="text-center text-gray-600 text-sm mt-1">
                Sehat ka safar yahan se shuru hua
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
