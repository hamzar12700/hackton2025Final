# Local Development Setup

This guide will help you set up the HealthMate application for local development without external dependencies.

## Quick Start

1. **Clone and Install**
   ```bash
   git clone <your-repo-url>
   cd project
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and add your API keys:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

## Local File Upload

The application now uses local file upload instead of Cloudinary:

- **How it works**: Files are converted to base64 and stored directly in your database
- **Benefits**: No external dependencies, works offline, simpler setup
- **Supported formats**: PDF, JPEG, JPG, PNG
- **Max file size**: 10MB

## Development Features

- ✅ **Local file storage** - No external cloud services needed
- ✅ **Supabase integration** - User authentication and database
- ✅ **Gemini AI analysis** - Medical report analysis
- ✅ **Bilingual support** - English and Roman Urdu
- ✅ **Responsive design** - Works on all devices

## Troubleshooting

### Common Issues

1. **File upload errors**: Make sure file is under 10MB and in supported format
2. **Supabase connection**: Verify your URL and API key in `.env`
3. **Gemini analysis**: Ensure your API key is valid and has quota remaining

### React DevTools

For better development experience, install React DevTools:
- [Chrome Extension](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi)
- [Firefox Extension](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)

## Production Deployment

When ready for production:
1. Set up proper file storage (Supabase Storage or similar)
2. Configure environment variables in your hosting platform
3. Update file upload limits based on your storage solution
