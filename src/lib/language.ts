export type Language = 'en' | 'ur';

export interface Translations {
  // Common
  loading: string;
  error: string;
  success: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  view: string;
  close: string;
  back: string;
  next: string;
  previous: string;
  
  // Auth
  signIn: string;
  signUp: string;
  signOut: string;
  email: string;
  password: string;
  fullName: string;
  dontHaveAccount: string;
  alreadyHaveAccount: string;
  createAccount: string;
  
  // Dashboard
  dashboard: string;
  timeline: string;
  reports: string;
  vitals: string;
  uploadReport: string;
  addVitals: string;
  healthMate: string;
  sehatKaSmartDost: string;
  
  // Reports
  reportTitle: string;
  reportType: string;
  reportDate: string;
  notes: string;
  uploadFile: string;
  analyzingWithAI: string;
  aiAnalysis: string;
  doctorQuestions: string;
  foodsToEat: string;
  foodsToAvoid: string;
  homeRemedies: string;
  abnormalValues: string;
  
  // Vitals
  bloodPressure: string;
  heartRate: string;
  temperature: string;
  weight: string;
  bloodSugar: string;
  systolic: string;
  diastolic: string;
  fasting: string;
  postMeal: string;
  
  // Disclaimer
  disclaimer: string;
  disclaimerUrdu: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    
    signIn: 'Sign In',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    email: 'Email',
    password: 'Password',
    fullName: 'Full Name',
    dontHaveAccount: "Don't have an account? Sign Up",
    alreadyHaveAccount: 'Already have an account? Sign In',
    createAccount: 'Create Account',
    
    dashboard: 'Dashboard',
    timeline: 'Timeline',
    reports: 'Reports',
    vitals: 'Vitals',
    uploadReport: 'Upload Report',
    addVitals: 'Add Vitals',
    healthMate: 'HealthMate',
    sehatKaSmartDost: 'Sehat ka Smart Dost',
    
    reportTitle: 'Report Title',
    reportType: 'Report Type',
    reportDate: 'Report Date',
    notes: 'Notes',
    uploadFile: 'Upload File',
    analyzingWithAI: 'Analyzing with AI...',
    aiAnalysis: 'AI Analysis',
    doctorQuestions: 'Questions for Doctor',
    foodsToEat: 'Foods to Eat',
    foodsToAvoid: 'Foods to Avoid',
    homeRemedies: 'Home Remedies',
    abnormalValues: 'Abnormal Values',
    
    bloodPressure: 'Blood Pressure',
    heartRate: 'Heart Rate',
    temperature: 'Temperature',
    weight: 'Weight',
    bloodSugar: 'Blood Sugar',
    systolic: 'Systolic',
    diastolic: 'Diastolic',
    fasting: 'Fasting',
    postMeal: 'Post Meal',
    
    disclaimer: 'AI is for understanding only, not for medical advice. Always consult your doctor.',
    disclaimerUrdu: 'Yeh AI sirf samajhne ke liye hai, ilaaj ke liye nahi. Hamesha apne doctor se mashwara karein.',
  },
  
  ur: {
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    save: 'Save Karo',
    cancel: 'Cancel',
    delete: 'Delete Karo',
    edit: 'Edit Karo',
    view: 'Dekho',
    close: 'Band Karo',
    back: 'Wapis',
    next: 'Agla',
    previous: 'Pichla',
    
    signIn: 'Sign In',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    email: 'Email',
    password: 'Password',
    fullName: 'Full Name',
    dontHaveAccount: 'Account nahi hai? Sign Up karo',
    alreadyHaveAccount: 'Account hai? Sign In karo',
    createAccount: 'Account Banayein',
    
    dashboard: 'Dashboard',
    timeline: 'Timeline',
    reports: 'Reports',
    vitals: 'Vitals',
    uploadReport: 'Report Upload Karo',
    addVitals: 'Vitals Add Karo',
    healthMate: 'HealthMate',
    sehatKaSmartDost: 'Sehat ka Smart Dost',
    
    reportTitle: 'Report ka Title',
    reportType: 'Report ka Type',
    reportDate: 'Report ki Date',
    notes: 'Notes',
    uploadFile: 'File Upload Karo',
    analyzingWithAI: 'AI se analyze kar raha hai...',
    aiAnalysis: 'AI Analysis',
    doctorQuestions: 'Doctor se Sawal',
    foodsToEat: 'Khane ke liye',
    foodsToAvoid: 'Nahi khane ke liye',
    homeRemedies: 'Ghar ke Nuskhe',
    abnormalValues: 'Abnormal Values',
    
    bloodPressure: 'Blood Pressure',
    heartRate: 'Heart Rate',
    temperature: 'Temperature',
    weight: 'Weight',
    bloodSugar: 'Blood Sugar',
    systolic: 'Systolic',
    diastolic: 'Diastolic',
    fasting: 'Fasting',
    postMeal: 'Post Meal',
    
    disclaimer: 'AI is for understanding only, not for medical advice. Always consult your doctor.',
    disclaimerUrdu: 'Yeh AI sirf samajhne ke liye hai, ilaaj ke liye nahi. Hamesha apne doctor se mashwara karein.',
  }
};

export const getText = (language: Language, key: keyof Translations): string => {
  return translations[language][key];
};
