/*
  # HealthMate Database Schema - Sehat ka Smart Dost

  ## Overview
  Complete database schema for HealthMate, a bilingual health companion app that helps
  users manage medical reports and vitals with AI-powered insights.

  ## New Tables

  ### 1. profiles
  - `id` (uuid, primary key) - References auth.users
  - `full_name` (text) - User's full name
  - `language_preference` (text) - 'en' or 'ur' for English or Roman Urdu
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last profile update

  ### 2. medical_reports
  - `id` (uuid, primary key) - Unique report identifier
  - `user_id` (uuid, foreign key) - References auth.users
  - `title` (text) - Report name (e.g., "Blood Test Oct 2024")
  - `report_type` (text) - Type: 'lab_test', 'prescription', 'scan', 'other'
  - `file_url` (text) - Cloudinary/storage URL for uploaded file
  - `file_type` (text) - MIME type (pdf, jpg, png)
  - `report_date` (date) - Date of the medical report
  - `uploaded_at` (timestamptz) - When file was uploaded
  - `notes` (text) - Optional user notes

  ### 3. ai_insights
  - `id` (uuid, primary key) - Unique insight identifier
  - `report_id` (uuid, foreign key) - References medical_reports
  - `user_id` (uuid, foreign key) - References auth.users
  - `summary_en` (text) - AI-generated summary in English
  - `summary_ur` (text) - AI-generated summary in Roman Urdu
  - `abnormal_values` (jsonb) - Array of highlighted abnormal values
  - `doctor_questions` (jsonb) - Suggested questions to ask doctor
  - `food_advice` (jsonb) - Foods to eat and avoid
  - `home_remedies` (text) - Suggested home remedies
  - `raw_gemini_response` (jsonb) - Complete Gemini API response
  - `created_at` (timestamptz) - When insight was generated

  ### 4. vitals
  - `id` (uuid, primary key) - Unique vitals entry identifier
  - `user_id` (uuid, foreign key) - References auth.users
  - `recorded_date` (date) - Date of vitals recording
  - `blood_pressure_systolic` (integer) - Systolic BP (e.g., 120)
  - `blood_pressure_diastolic` (integer) - Diastolic BP (e.g., 80)
  - `blood_sugar` (decimal) - Blood sugar level (mg/dL)
  - `weight` (decimal) - Weight in kg
  - `temperature` (decimal) - Body temperature in °F or °C
  - `heart_rate` (integer) - Heart rate in bpm
  - `notes` (text) - Optional notes about vitals
  - `created_at` (timestamptz) - Entry creation timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only access their own data
  - Authenticated access required for all operations
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  language_preference text DEFAULT 'en' CHECK (language_preference IN ('en', 'ur')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create medical_reports table
CREATE TABLE IF NOT EXISTS medical_reports (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  report_type text NOT NULL CHECK (report_type IN ('lab_test', 'prescription', 'scan', 'other')),
  file_url text NOT NULL,
  file_type text NOT NULL,
  report_date date NOT NULL,
  uploaded_at timestamptz DEFAULT now(),
  notes text DEFAULT ''
);

ALTER TABLE medical_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reports"
  ON medical_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reports"
  ON medical_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reports"
  ON medical_reports FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reports"
  ON medical_reports FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create ai_insights table
CREATE TABLE IF NOT EXISTS ai_insights (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id uuid NOT NULL REFERENCES medical_reports(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  summary_en text NOT NULL,
  summary_ur text NOT NULL,
  abnormal_values jsonb DEFAULT '[]'::jsonb,
  doctor_questions jsonb DEFAULT '[]'::jsonb,
  food_advice jsonb DEFAULT '{}'::jsonb,
  home_remedies text DEFAULT '',
  raw_gemini_response jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own insights"
  ON ai_insights FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own insights"
  ON ai_insights FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own insights"
  ON ai_insights FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create vitals table
CREATE TABLE IF NOT EXISTS vitals (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recorded_date date NOT NULL,
  blood_pressure_systolic integer,
  blood_pressure_diastolic integer,
  blood_sugar decimal(5,2),
  weight decimal(5,2),
  temperature decimal(4,1),
  heart_rate integer,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE vitals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own vitals"
  ON vitals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own vitals"
  ON vitals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own vitals"
  ON vitals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own vitals"
  ON vitals FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_medical_reports_user_id ON medical_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_medical_reports_report_date ON medical_reports(report_date DESC);
CREATE INDEX IF NOT EXISTS idx_ai_insights_report_id ON ai_insights(report_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_user_id ON ai_insights(user_id);
CREATE INDEX IF NOT EXISTS idx_vitals_user_id ON vitals(user_id);
CREATE INDEX IF NOT EXISTS idx_vitals_recorded_date ON vitals(recorded_date DESC);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for profiles table
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
