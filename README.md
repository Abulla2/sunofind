# Sunofind

A music recognition mobile application built with React, Vite, and Capacitor.

## Project Structure

```
src/
├── components/     # React components
├── hooks/          # Custom React hooks
├── utils/          # Utility functions
├── assets/         # Static assets (images, icons, etc.)
├── App.jsx         # Main App component
├── main.jsx        # Application entry point
├── index.css       # Global styles
└── App.css         # App component styles
```

## Environment Variables

The application requires the following environment variables:

- `VITE_ACOUSTID_API_KEY` - AcoustID API key (free at https://acoustid.org/new-application)
- `VITE_ADMOB_APP_ID` - AdMob application ID

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Capacitor

This project uses Capacitor to build native mobile applications for Android and iOS.

To add Capacitor to the project, you would typically run:
```bash
npm install @capacitor/core @capacitor/cli
npx cap init
npm install @capacitor/android @capacitor/ios
npx cap add android
npx cap add ios
```

## Dependencies

- axios
- @capacitor/core
- @capacitor/cli
- @capacitor/android
- @capacitor/ios
- @capacitor/haptics
- lucide-react