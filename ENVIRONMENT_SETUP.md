# Environment Setup

This project requires environment variables to be configured for full functionality.

## Required Environment Variables

Create a `.env` file in the root directory with the following variables:

### Supabase Configuration
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Google Gemini AI Configuration
```env
VITE_GEMINI_API_KEY=your_gemini_api_key
```

### File Upload
File uploads are now handled locally using base64 encoding, so no external cloud storage service is required.

## How to Get API Keys

### Supabase
1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Go to Settings > API
4. Copy the Project URL and anon/public key

### Google Gemini
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Copy the generated key
4. Make sure to use the latest Google Generative AI library

### File Storage
Files are now stored locally using base64 encoding in your database, eliminating the need for external file storage services.

## Setup Instructions

1. Copy `env.example` to `.env`
2. Fill in your actual API keys and URLs
3. Restart your development server

## Security Notes

- Never commit your `.env` file to version control
- The `.env` file is already included in `.gitignore`
- Use the example file as a template for team members
