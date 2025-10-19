import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Sparkles, AlertCircle, Apple, Home, MessageCircle, Languages, RefreshCw } from 'lucide-react';
import { analyzeReportWithGemini, isGeminiApiKeyConfigured } from '../lib/gemini';

interface Report {
  id: string;
  title: string;
  report_type: string;
  file_url: string;
  file_type: string;
  report_date: string;
  notes: string;
}

interface Insight {
  summary_en: string;
  summary_ur: string;
  abnormal_values: Array<{
    name: string;
    value: string;
    normal_range: string;
    status: 'high' | 'low';
  }>;
  doctor_questions: string[];
  food_advice: {
    foods_to_eat: string[];
    foods_to_avoid: string[];
  };
  home_remedies: string;
}

interface ReportDetailsProps {
  report: Report;
  onBack: () => void;
  onUpdate: () => void;
}

export function ReportDetails({ report, onBack }: ReportDetailsProps) {
  const { user } = useAuth();
  const [insight, setInsight] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ur'>('en');

  useEffect(() => {
    loadInsight();
  }, [report.id]);

  const loadInsight = async () => {
    setLoading(true);
    console.log('Loading insight for report ID:', report.id);
    
    const { data, error } = await supabase
      .from('ai_insights')
      .select('*')
      .eq('report_id', report.id)
      .maybeSingle();

    console.log('AI insights query result:', { data, error });

    if (!error && data) {
      console.log('Setting insight data:', data);
      setInsight({
        summary_en: data.summary_en || 'No summary available',
        summary_ur: data.summary_ur || 'Summary available nahi hai',
        abnormal_values: data.abnormal_values || [],
        doctor_questions: data.doctor_questions || [],
        food_advice: data.food_advice || { foods_to_eat: [], foods_to_avoid: [] },
        home_remedies: data.home_remedies || 'No home remedies suggested',
      });
    } else {
      console.log('No AI insights found or error occurred:', error);
      setInsight(null);
    }
    setLoading(false);
  };

  const generateAIAnalysis = async () => {
    if (!user) return;
    
    if (!isGeminiApiKeyConfigured()) {
      alert('Gemini API key is not configured. Please set VITE_GEMINI_API_KEY in your environment variables.');
      return;
    }
    
    setAnalyzing(true);
    try {
      console.log('Manually generating AI analysis for report:', report.id);
      const analysis = await analyzeReportWithGemini(report.file_url, report.file_type);
      console.log('Manual AI analysis completed:', analysis);

      const { error: insertError } = await supabase.from('ai_insights').insert({
        report_id: report.id,
        user_id: user.id,
        summary_en: analysis.summary_en,
        summary_ur: analysis.summary_ur,
        abnormal_values: analysis.abnormal_values,
        doctor_questions: analysis.doctor_questions,
        food_advice: analysis.food_advice,
        home_remedies: analysis.home_remedies,
        raw_gemini_response: analysis,
      });

      if (insertError) {
        console.error('Failed to save AI insights:', insertError);
        alert('Failed to save AI analysis. Please try again.');
      } else {
        console.log('AI insights saved successfully');
        // Reload the insight
        await loadInsight();
      }
    } catch (aiError) {
      console.error('AI analysis failed:', aiError);
      alert('AI analysis failed. Please check your Gemini API key and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-teal-600 hover:text-teal-700 mb-6 font-medium"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Reports</span>
      </button>

      <div className="bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl p-6 mb-6 text-white">
        <h1 className="text-2xl font-bold mb-2">{report.title}</h1>
        <p className="text-teal-50">
          Date: {new Date(report.report_date).toLocaleDateString()}
        </p>
      </div>

      <div className="mb-6">
        <a
          href={report.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-white border-2 border-teal-500 text-teal-600 hover:bg-teal-50 font-medium py-2 px-6 rounded-lg transition"
        >
          View Original File
        </a>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-500 border-t-transparent"></div>
          <p className="text-gray-600 mt-4">Loading AI insights...</p>
        </div>
      ) : insight ? (
        <div className="space-y-6">
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
              className="flex items-center space-x-2 px-4 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition"
            >
              <Languages className="w-4 h-4" />
              <span>{language === 'en' ? 'Roman Urdu' : 'English'}</span>
            </button>
          </div>

          <div className="bg-teal-50 border border-teal-200 rounded-xl p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Sparkles className="w-6 h-6 text-teal-600" />
              <h2 className="text-xl font-bold text-gray-900">AI Summary</h2>
            </div>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {language === 'en' ? insight.summary_en : insight.summary_ur}
            </p>
          </div>

          {insight.abnormal_values && insight.abnormal_values.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
              <div className="flex items-center space-x-2 mb-4">
                <AlertCircle className="w-6 h-6 text-amber-600" />
                <h2 className="text-xl font-bold text-gray-900">Abnormal Values</h2>
              </div>
              <div className="space-y-3">
                {insight.abnormal_values.map((item, idx) => (
                  <div key={idx} className="bg-white rounded-lg p-4 border border-amber-200">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-gray-900">{item.name}</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        item.status === 'high' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {item.status === 'high' ? 'High' : 'Low'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Current: <span className="font-medium">{item.value}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Normal Range: <span className="font-medium">{item.normal_range}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {insight.doctor_questions && insight.doctor_questions.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <div className="flex items-center space-x-2 mb-4">
                <MessageCircle className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-gray-900">Questions for Your Doctor</h2>
              </div>
              <ul className="space-y-2">
                {insight.doctor_questions.map((question, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-blue-600 font-bold">{idx + 1}.</span>
                    <span className="text-gray-700">{question}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {insight.food_advice && (insight.food_advice.foods_to_eat?.length > 0 || insight.food_advice.foods_to_avoid?.length > 0) && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Apple className="w-6 h-6 text-green-600" />
                <h2 className="text-xl font-bold text-gray-900">Food Advice</h2>
              </div>

              {insight.food_advice.foods_to_eat && insight.food_advice.foods_to_eat.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-semibold text-green-800 mb-2">Foods to Eat:</h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {insight.food_advice.foods_to_eat.map((food, idx) => (
                      <li key={idx} className="flex items-center space-x-2 text-gray-700">
                        <span className="text-green-600">✓</span>
                        <span>{food}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {insight.food_advice.foods_to_avoid && insight.food_advice.foods_to_avoid.length > 0 && (
                <div>
                  <h3 className="font-semibold text-red-800 mb-2">Foods to Avoid:</h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {insight.food_advice.foods_to_avoid.map((food, idx) => (
                      <li key={idx} className="flex items-center space-x-2 text-gray-700">
                        <span className="text-red-600">✗</span>
                        <span>{food}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {insight.home_remedies && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Home className="w-6 h-6 text-purple-600" />
                <h2 className="text-xl font-bold text-gray-900">Home Remedies</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">{insight.home_remedies}</p>
            </div>
          )}

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-6">
            <p className="text-sm text-amber-900 text-center">
              <strong>Disclaimer:</strong> AI is for understanding only, not for medical advice. Always consult your doctor.
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No AI insights available</h3>
          <p className="text-gray-600 mb-4">
            AI analysis was not performed for this report. This could happen if:
          </p>
          <ul className="text-sm text-gray-600 text-left max-w-md mx-auto mb-6 space-y-1">
            <li>• Gemini API key is not configured</li>
            <li>• AI analysis failed during upload</li>
            <li>• Report was uploaded before AI integration</li>
          </ul>
          <div className="space-y-4">
            {isGeminiApiKeyConfigured() ? (
              <>
                <p className="text-xs text-gray-500">
                  AI analysis is available. Click the button below to generate insights for this report.
                </p>
                <button
                  onClick={generateAIAnalysis}
                  disabled={analyzing}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {analyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate AI Analysis</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              <>
                <p className="text-xs text-red-600 font-medium">
                  Gemini API key is not configured.
                </p>
                <p className="text-xs text-gray-500">
                  To enable AI analysis, set VITE_GEMINI_API_KEY in your environment variables and restart the application.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
