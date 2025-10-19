import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { FileText, ExternalLink, Sparkles, Trash2, Calendar } from 'lucide-react';
import { ReportDetails } from './ReportDetails';
import { getText } from '../lib/language';

interface Report {
  id: string;
  title: string;
  report_type: string;
  file_url: string;
  report_date: string;
  notes: string;
  uploaded_at: string;
}

export function ReportsList() {
  const { user, language } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    loadReports();
  }, [user]);

  const loadReports = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('medical_reports')
      .select('*')
      .eq('user_id', user.id)
      .order('report_date', { ascending: false });

    if (!error && data) {
      setReports(data);
    }
    setLoading(false);
  };

  const deleteReport = async (id: string) => {
    const confirmMessage = language === 'en' 
      ? 'Are you sure you want to delete this report?' 
      : 'Kya aap yeh report delete karna chahte hain?';
    
    if (!confirm(confirmMessage)) return;

    await supabase.from('medical_reports').delete().eq('id', id);
    loadReports();
  };

  const getReportTypeLabel = (type: string) => {
    const labels: Record<string, { en: string; ur: string }> = {
      lab_test: { en: 'Lab Test', ur: 'Lab Test' },
      prescription: { en: 'Prescription', ur: 'Prescription' },
      scan: { en: 'Scan', ur: 'Scan' },
      other: { en: 'Other', ur: 'Other' },
    };
    return labels[type]?.[language] || type;
  };

  const getReportTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      lab_test: 'bg-blue-100 text-blue-700',
      prescription: 'bg-green-100 text-green-700',
      scan: 'bg-purple-100 text-purple-700',
      other: 'bg-gray-100 text-gray-700',
    };
    return colors[type] || colors.other;
  };

  if (selectedReport) {
    return (
      <ReportDetails
        report={selectedReport}
        onBack={() => setSelectedReport(null)}
        onUpdate={loadReports}
      />
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-500 border-t-transparent"></div>
        <p className="text-gray-600 mt-4">{language === 'en' ? 'Loading reports...' : 'Reports load kar raha hai...'}</p>
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">{language === 'en' ? 'No reports yet' : 'Abhi tak koi reports nahi'}</h3>
        <p className="text-gray-600">{language === 'en' ? 'Upload your first medical report to get started' : 'Start karne ke liye apna pehla medical report upload karo'}</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Medical Reports</h2>

      <div className="space-y-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition border border-gray-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <FileText className="w-5 h-5 text-teal-600" />
                  <h3 className="font-semibold text-gray-900">{report.title}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getReportTypeColor(report.report_type)}`}>
                    {getReportTypeLabel(report.report_type)}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(report.report_date).toLocaleDateString()}</span>
                </div>

                {report.notes && (
                  <p className="text-sm text-gray-600 mb-3">{report.notes}</p>
                )}

                <div className="flex space-x-2">
                  <button
                    onClick={() => setSelectedReport(report)}
                    className="flex items-center space-x-1 text-sm text-teal-600 hover:text-teal-700 font-medium"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>View Details</span>
                  </button>

                  <a
                    href={report.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-700"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open File</span>
                  </a>
                </div>
              </div>

              <button
                onClick={() => deleteReport(report.id)}
                className="text-red-500 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
