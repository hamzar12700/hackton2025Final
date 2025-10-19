import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { uploadFileLocally, isValidFileType, getMaxFileSize } from '../lib/cloudinary';
import { analyzeReportWithGemini } from '../lib/gemini';
import { Loader2, Upload, FileText, CheckCircle } from 'lucide-react';
import { getText } from '../lib/language';

interface UploadReportProps {
  onComplete: () => void;
}

export function UploadReport({ onComplete }: UploadReportProps) {
  const { user, language } = useAuth();
  const [title, setTitle] = useState('');
  const [reportType, setReportType] = useState<'lab_test' | 'prescription' | 'scan' | 'other'>('lab_test');
  const [reportDate, setReportDate] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!isValidFileType(selectedFile)) {
      setError(language === 'en' ? 'Please upload a PDF, JPG, or PNG file' : 'PDF, JPG, ya PNG file upload karo');
      return;
    }

    if (selectedFile.size > getMaxFileSize()) {
      setError(language === 'en' ? 'File size must be less than 10MB' : 'File size 10MB se kam hona chahiye');
      return;
    }

    setFile(selectedFile);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setLoading(true);
    setError('');

    try {
      setUploadProgress(language === 'en' ? 'Uploading file...' : 'File upload kar raha hai...');
      const fileUrl = await uploadFileLocally(file);

      setUploadProgress(language === 'en' ? 'Saving report...' : 'Report save kar raha hai...');
      const { data: report, error: reportError } = await supabase
        .from('medical_reports')
        .insert({
          user_id: user.id,
          title,
          report_type: reportType,
          file_url: fileUrl,
          file_type: file.type,
          report_date: reportDate,
          notes,
        })
        .select()
        .single();

      if (reportError) throw reportError;

      // Always try AI analysis if Gemini API key is available
      setUploadProgress(language === 'en' ? 'Analyzing with AI...' : 'AI se analyze kar raha hai...');
      try {
        console.log('Starting AI analysis for report:', report.id);
        const analysis = await analyzeReportWithGemini(fileUrl, file.type);
        console.log('AI analysis completed:', analysis);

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
        } else {
          console.log('AI insights saved successfully');
        }
      } catch (aiError) {
        console.error('AI analysis failed:', aiError);
        // Continue even if AI analysis fails
      }

      setUploadProgress(language === 'en' ? 'Complete!' : 'Complete!');
      setSuccess(true);
      setTimeout(() => {
        onComplete();
      }, 1000);
    } catch (err: any) {
      setError(err.message || (language === 'en' ? 'Failed to upload report' : 'Report upload fail'));
      setLoading(false);
      setUploadProgress('');
    }
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'en' ? 'Report Uploaded Successfully!' : 'Report Successfully Upload!'}
        </h2>
        <p className="text-gray-600">
          {language === 'en' ? 'Your medical report has been saved and analyzed.' : 'Aapka medical report save ho gaya aur analyze ho gaya.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {language === 'en' ? 'Upload Medical Report' : 'Medical Report Upload Karo'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {getText(language, 'reportTitle')}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder={language === 'en' ? 'e.g., Blood Test October 2024' : 'maslan, Blood Test October 2024'}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {getText(language, 'reportType')}
          </label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as any)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            required
          >
            <option value="lab_test">{language === 'en' ? 'Lab Test' : 'Lab Test'}</option>
            <option value="prescription">{language === 'en' ? 'Prescription' : 'Prescription'}</option>
            <option value="scan">{language === 'en' ? 'Scan (X-ray, Ultrasound, etc.)' : 'Scan (X-ray, Ultrasound, etc.)'}</option>
            <option value="other">{language === 'en' ? 'Other' : 'Other'}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {getText(language, 'reportDate')}
          </label>
          <input
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {language === 'en' ? 'Upload File (PDF, JPG, PNG - Max 10MB)' : 'File Upload Karo (PDF, JPG, PNG - Max 10MB)'}
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-teal-500 transition">
            <input
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              id="file-upload"
              required
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              {file ? (
                <div className="flex items-center justify-center space-x-2 text-teal-600">
                  <FileText className="w-6 h-6" />
                  <span>{file.name}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-2">
                  <Upload className="w-12 h-12 text-gray-400" />
                  <span className="text-gray-600">Click to upload or drag and drop</span>
                </div>
              )}
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {language === 'en' ? 'Notes (Optional)' : 'Notes (Optional)'}
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            rows={3}
            placeholder={language === 'en' ? 'Any additional notes...' : 'Koi additional notes...'}
          />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>{language === 'en' ? 'AI Analysis:' : 'AI Analysis:'}</strong>{' '}
            {language === 'en' 
              ? 'Your report will be automatically analyzed with AI to provide insights and summaries in both English and Roman Urdu.'
              : 'Aapka report automatically AI se analyze ho ga insights aur summaries ke liye English aur Roman Urdu mein.'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {uploadProgress && (
          <div className="bg-teal-50 border border-teal-200 text-teal-700 px-4 py-3 rounded-lg text-sm flex items-center space-x-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{uploadProgress}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-500 hover:bg-teal-600 text-white font-medium py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{language === 'en' ? 'Uploading...' : 'Upload kar raha hai...'}</span>
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              <span>{language === 'en' ? 'Upload Report' : 'Report Upload Karo'}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
