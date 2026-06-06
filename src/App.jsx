import React, { useState, useEffect, useCallback } from 'react';
import WaveBars from './components/WaveBars';
import { useMusicRecognition } from './hooks/useMusicRecognition';
import { loadHistory, saveHistory, loadSettings, saveSettings } from './utils/storage';

const App = () => {
  // State management
  const [currentScreen, setCurrentScreen] = useState('home');
  const [showResult, setShowResult] = useState(false);
  const [showNotFound, setShowNotFound] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [recognizedSong, setRecognizedSong] = useState(null);
  const [history, setHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [settings, setSettings] = useState({
    vibrateOnResult: true,
    autoRecognize: false,
    musicApp: 'youtube',
    theme: 'dark',
    language: 'english',
    historyLimit: '50'
  });
  const [activeChartTab, setActiveChartTab] = useState('Pakistan');
  const [chartsData, setChartsData] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  const getRandomEmoji = useCallback(() => {
    const emojis = ['🎵', '🎶', '🎤', '🎧', '🎼', '🎹', '🎸', '🥁', '🎺', '🎻'];
    return emojis[Math.floor(Math.random() * emojis.length)];
  }, []);

  const handleRecognitionSuccess = useCallback((song) => {
    const entry = { ...song, emoji: getRandomEmoji() };
    setRecognizedSong(entry);
    setHistory((prev) => [entry, ...prev.slice(0, 49)]);
    setShowResult(true);

    if (settings.vibrateOnResult && navigator.vibrate) {
      navigator.vibrate([200]);
    }
  }, [getRandomEmoji, settings.vibrateOnResult]);

  const handleRecognitionNotFound = useCallback(() => {
    setShowNotFound(true);
  }, []);

  const handleRecognitionError = useCallback((error) => {
    if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') {
      setErrorMessage('Microphone permission denied. Please allow microphone access to recognize songs.');
      return;
    }

    if (error?.message?.includes('API key') || error?.message?.includes('credentials')) {
      setErrorMessage(error.message);
      return;
    }

    setErrorMessage(error?.message || 'Recognition failed. Please try again.');
  }, []);

  const {
    recognizeSong,
    isListening,
    isProcessing,
    audioLevels,
    recordDurationSec,
  } = useMusicRecognition({
    onSuccess: handleRecognitionSuccess,
    onNotFound: handleRecognitionNotFound,
    onError: handleRecognitionError,
  });

  // Mock data for charts
  const mockCharts = {
    Pakistan: [
      { id: 1, rank: 1, emoji: '🔥', name: 'Pasoori', artist: 'Shae Gill, Ali Sethi' },
      { id: 2, rank: 2, emoji: '💫', name: 'Kana Yaari', artist: 'Kaifi Khalil' },
      { id: 3, rank: 3, emoji: '🎶', name: 'Mahi Aaja', artist: 'Ali Zafar' },
      { id: 4, rank: 4, emoji: '🎵', name: 'Dil Na Jaan', artist: 'Rahat Fateh Ali Khan' },
      { id: 5, rank: 5, emoji: '✨', name: 'Jee Karda', artist: 'B Praak' },
      { id: 6, rank: 6, emoji: '🎤', name: 'Baarish Ki Jaaye', artist: 'B Praak, Neha Kakkar' },
      { id: 7, rank: 7, emoji: '🌟', name: 'Mann Bharryaa', artist: 'B Praak' },
      { id: 8, rank: 8, emoji: '💖', name: 'Tera Yaar Hoon Main', artist: 'Arijit Singh' },
      { id: 9, rank: 9, emoji: '💫', name: 'Raatan Lambiyan', artist: 'Jubin Nautiyal, Asees Kaur' },
      { id: 10, rank: 10, emoji: '🔥', name: 'Besharam Bewaffa', artist: 'Jubin Nautiyal' }
    ],
    Pop: [
      { id: 11, rank: 1, emoji: '🔥', name: 'Brown Munde', artist: 'AP Dhillon, Gurinder Gill' },
      { id: 12, rank: 2, emoji: '💫', name: '5 Taara', artist: 'Diljit Dosanjh' },
      { id: 13, rank: 3, emoji: '🎶', name: 'Proper Patola', artist: 'Badshah, Arjun' },
      { id: 14, rank: 4, emoji: '🎵', name: 'Guru', artist: 'Jugraj Sandhu' },
      { id: 15, rank: 5, emoji: '✨', name: 'Laung Laachi', artist: 'Mannat Noor' },
      { id: 16, rank: 6, emoji: '🎤', name: 'Suit Suit', artist: 'Guru Randhawa' },
      { id: 17, rank: 7, emoji: '🌟', name: 'High Rated Gabru', artist: 'Guru Randhawa' },
      { id: 18, rank: 8, emoji: '💖', name: 'Patola', artist: 'Bohemia, Arjun' },
      { id: 19, rank: 9, emoji: '💫', name: 'Lahore', artist: 'Guru Randhawa' },
      { id: 20, rank: 10, emoji: '🔥', name: 'Made In India', artist: 'Jugraj Sandhu' }
    ],
    Qawwali: [
      { id: 21, rank: 1, emoji: '🙏', name: 'Allah Hoo', artist: 'Abida Parveen' },
      { id: 22, rank: 2, emoji: '💫', name: 'Tum Hi Ho', artist: 'A.R. Rahman' },
      { id: 23, rank: 3, emoji: '🎶', name: 'Kun Faya Kun', artist: 'A.R. Rahman' },
      { id: 24, rank: 4, emoji: '🎵', name: 'Bhar Do Jholi', artist: 'Adnan Sami' },
      { id: 25, rank: 5, emoji: '✨', name: 'Tajdar-e-Haram', artist: 'Atif Aslam' },
      { id: 26, rank: 6, emoji: '🎤', name: 'Mere Rashke Qamar', artist: 'Ustad Nusrat Fateh Ali Khan' },
      { id: 27, rank: 7, emoji: '🌟', name: 'Dum Mast Qalandar', artist: 'Ustad Nusrat Fateh Ali Khan' },
      { id: 28, rank: 8, emoji: '💖', name: 'Zaroori Tha', artist: 'Rahat Fateh Ali Khan' },
      { id: 29, rank: 9, emoji: '💫', name: 'Afreen Afreen', artist: 'Rahat Fateh Ali Khan' },
      { id: 30, rank: 10, emoji: '🔥', name: 'Sajna Ve', artist: 'Saeen Zahoor' }
    ],
    Folk: [
      { id: 31, rank: 1, emoji: '🌾', name: 'Manka Keeta', artist: 'Arif Lohar' },
      { id: 32, rank: 2, emoji: '💫', name: 'Jugni', artist: 'Arif Lohar' },
      { id: 33, rank: 3, emoji: '🎶', name: 'Kala Jadoo', artist: 'Rahat Fateh Ali Khan' },
      { id: 34, rank: 4, emoji: '🎵', name: 'Mera Pind', artist: 'Sultan Rahi' },
      { id: 35, rank: 5, emoji: '✨', name: 'Heer', artist: 'Abida Parveen' },
      { id: 36, rank: 6, emoji: '🎤', name: 'Jee Karda', artist: 'Babbu Maan' },
      { id: 37, rank: 7, emoji: '🌟', name: 'Laung Laachi', artist: 'Mannat Noor' },
      { id: 38, rank: 8, emoji: '💖', name: 'Kachiyan De Vich', artist: 'Malkit Singh' },
      { id: 39, rank: 9, emoji: '💫', name: 'Nachna Nai Penda', artist: 'Shehzad Roy' },
      { id: 40, rank: 10, emoji: '🔥', name: 'Mainu Ishq Tera', artist: 'Rahat Fateh Ali Khan' }
    ],
    'Drama OST': [
      { id: 41, rank: 1, emoji: '📺', name: 'Humsafar', artist: 'Sajjad Ali' },
      { id: 42, rank: 2, emoji: '💫', name: 'Bol Kaffara', artist: 'Rahat Fateh Ali Khan' },
      { id: 43, rank: 3, emoji: '🎶', name: 'Diyar-e-Dil', artist: 'Hadiqa Kiani' },
      { id: 44, rank: 4, emoji: '🎵', name: 'Mere Paas Tum Ho', artist: 'Zohaib Hassan' },
      { id: 45, rank: 5, emoji: '✨', name: 'Diyar-e-Dil', artist: 'Hadiqa Kiani' },
      { id: 46, rank: 6, emoji: '🎤', name: 'Mann Bharryaa', artist: 'B Praak' },
      { id: 47, rank: 7, emoji: '🌟', name: 'Tera Yaar Hoon Main', artist: 'Arijit Singh' },
      { id: 48, rank: 8, emoji: '💖', name: 'Raatan Lambiyan', artist: 'Jubin Nautiyal, Asees Kaur' },
      { id: 49, rank: 9, emoji: '💫', name: 'Besharam Bewaffa', artist: 'Jubin Nautiyal' },
      { id: 50, rank: 10, emoji: '🔥', name: 'Pasoori', artist: 'Shae Gill, Ali Sethi' }
    ]
  };

  // Load data from localStorage on mount
  useEffect(() => {
    setHistory(loadHistory());
    setSettings(loadSettings({
      vibrateOnResult: true,
      autoRecognize: false,
      musicApp: 'youtube',
      theme: 'dark',
      language: 'english',
      historyLimit: '50',
    }));
    setChartsData(mockCharts);
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    saveHistory(history);
  }, [history]);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const startRecognition = () => {
    setErrorMessage('');
    recognizeSong();
  };

  // Open YouTube search
  const openYouTube = (query) => {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    window.open(searchUrl, '_blank');
  };

  // Handle search
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const historyResults = history.filter(song =>
      song.name.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query)
    );

    const chartResults = Object.values(chartsData).flat().filter(song =>
      song.name.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query)
    );

    setSearchResults([...historyResults, ...chartResults]);
  };

  // Clear history
  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      setHistory([]);
      localStorage.removeItem('sunofind_history');
    }
  };

  // Toggle settings
  const toggleSetting = (setting) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  // Update setting
  const updateSetting = (setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  // Navigation Icons
  const HomeIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke={currentScreen === 'home' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 22V12H15V22" stroke={currentScreen === 'home' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const LibraryIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3Z" stroke={currentScreen === 'library' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 9H15" stroke={currentScreen === 'library' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 13H15" stroke={currentScreen === 'library' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 17H13" stroke={currentScreen === 'library' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const ChartsIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 20V10" stroke={currentScreen === 'charts' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M18 20V4" stroke={currentScreen === 'charts' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6 20V16" stroke={currentScreen === 'charts' ? '#00c9a7' : '#f0f4f8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const SettingsIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="#f0f4f8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19.4 15C19.2663 15.4888 19.0338 15.9444 18.718 16.3373C18.4022 16.7302 18.0105 17.0505 17.57 17.276L19 19L17.5 20.5L15.776 19.218C15.3589 19.432 14.9036 19.5583 14.438 19.589C13.9724 19.6197 13.5064 19.5542 13.068 19.396L12 19L10.932 19.396C10.4936 19.5542 10.0276 19.6197 9.562 19.589C9.09642 19.5583 8.64106 19.432 8.224 19.218L6.5 20.5L5 19L6.43 17.276C6.01052 17.0505 5.61876 16.7302 5.30299 16.3373C4.98722 15.9444 4.75471 15.4888 4.621 15L3 14L4.621 13C4.75471 12.5112 4.98722 12.0556 5.30299 11.6627C5.61876 11.2698 6.01052 10.9495 6.45 10.724L5 9L6.5 7.5L8.224 8.782C8.64106 8.56802 9.09642 8.44173 9.562 8.41103C10.0276 8.38033 10.4936 8.44577 10.932 8.604L12 9L13.068 8.604C13.5064 8.44577 13.9724 8.38033 14.438 8.41103C14.9036 8.44173 15.3589 8.56802 15.776 8.782L17.5 7.5L19 9L17.57 10.724C17.9895 10.9495 18.3812 11.2698 18.697 11.6627C19.0128 12.0556 19.2453 12.5112 19.379 13L21 14L19.4 15Z" stroke="#f0f4f8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const MicIcon = () => (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="16" fill="#00c9a7"/>
      <path d="M24 16C21.7909 16 20 17.7909 20 20V28C20 30.2091 21.7909 32 24 32C26.2091 32 28 30.2091 28 28V20C28 17.7909 26.2091 16 24 16Z" fill="#080c10"/>
      <path d="M20 20H22V28H20V20ZM26 20H28V28H26V20Z" fill="#f0f4f8"/>
    </svg>
  );

  const SearchIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="8" stroke="#f0f4f8" strokeWidth="2"/>
      <path d="M21 21L16.65 16.65" stroke="#f0f4f8" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );

  const YouTubeIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M22.54 6.42C22.42 5.93 22.18 5.48 21.84 5.14C21.5 4.8 21.05 4.56 20.56 4.44C19.19 4.1 12 4.1 12 4.1C12 4.1 4.81 4.1 3.44 4.44C2.95 4.56 2.5 4.8 2.16 5.14C1.82 5.48 1.58 5.93 1.46 6.42C1.1 7.8 1.1 10.7 1.1 10.7C1.1 10.7 1.1 13.6 1.46 14.98C1.58 15.47 1.82 15.92 2.16 16.26C2.5 16.6 2.95 16.84 3.44 16.96C4.81 17.3 12 17.3 12 17.3C12 17.3 19.19 17.3 20.56 16.96C21.05 16.84 21.5 16.6 21.84 16.26C22.18 15.92 22.42 15.47 22.54 14.98C22.9 13.6 22.9 10.7 22.9 10.7C22.9 10.7 22.9 7.8 22.54 6.42Z" stroke="#FF0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9.75 12.75L15.75 12.75" stroke="#FF0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9.75 12.75L15.75 12.75" stroke="#FF0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12.75 9.75L15.75 12.75L12.75 15.75" stroke="#FF0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const SettingsGearIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="#f0f4f8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19.4 15C19.2663 15.4888 19.0338 15.9444 18.718 16.3373C18.4022 16.7302 18.0105 17.0505 17.57 17.276L19 19L17.5 20.5L15.776 19.218C15.3589 19.432 14.9036 19.5583 14.438 19.589C13.9724 19.6197 13.5064 19.5542 13.068 19.396L12 19L10.932 19.396C10.4936 19.5542 10.0276 19.6197 9.562 19.589C9.09642 19.5583 8.64106 19.432 8.224 19.218L6.5 20.5L5 19L6.43 17.276C6.01052 17.0505 5.61876 16.7302 5.30299 16.3373C4.98722 15.9444 4.75471 15.4888 4.621 15L3 14L4.621 13C4.75471 12.5112 4.98722 12.0556 5.30299 11.6627C5.61876 11.2698 6.01052 10.9495 6.45 10.724L5 9L6.5 7.5L8.224 8.782C8.64106 8.56802 9.09642 8.44173 9.562 8.41103C10.0276 8.38033 10.4936 8.44577 10.932 8.604L12 9L13.068 8.604C13.5064 8.44577 13.9724 8.38033 14.438 8.41103C14.9036 8.44173 15.3589 8.56802 15.776 8.782L17.5 7.5L19 9L17.57 10.724C17.9895 10.9495 18.3812 11.2698 18.697 11.6627C19.0128 12.0556 19.2453 12.5112 19.379 13L21 14L19.4 15Z" stroke="#f0f4f8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const DotsIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="1" fill="#f0f4f8"/>
      <circle cx="19" cy="12" r="1" fill="#f0f4f8"/>
      <circle cx="5" cy="12" r="1" fill="#f0f4f8"/>
    </svg>
  );

  // Render current screen
  const renderHomeScreen = () => (
    <div style={{ padding: '20px', height: 'calc(100vh - 80px)', overflowY: 'auto' }}>
      {/* Top Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div style={{ fontSize: '20px', fontWeight: '600', color: '#f0f4f8' }}>Library</div>
        <DotsIcon />
        <div style={{ fontSize: '20px', fontWeight: '600', color: '#f0f4f8' }}>Charts</div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div style={{
          background: '#1a2230',
          borderRadius: '12px',
          padding: '15px',
          marginBottom: '20px',
          color: '#f87171',
          fontSize: '14px',
          textAlign: 'center'
        }}>
          {errorMessage}
        </div>
      )}

      {/* Listening State */}
      {isListening || isProcessing ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
          <div style={{ fontSize: '24px', fontWeight: '600', color: '#f0f4f8', marginBottom: '30px' }}>
            {isProcessing ? 'Identifying...' : 'Listening...'}
          </div>
          <div style={{ position: 'relative', marginBottom: '30px' }}>
            <div
              style={{
                width: '168px',
                height: '168px',
                borderRadius: '50%',
                background: '#1a2230',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 0 0 rgba(0, 201, 167, 0.7)',
                animation: 'pulse 2s infinite'
              }}
            >
              <MicIcon />
            </div>
          </div>
          {isListening && <WaveBars levels={audioLevels} />}
          <div style={{ marginTop: '20px', fontSize: '16px', color: '#a0aec0' }}>
            {isProcessing
              ? 'Matching song fingerprint...'
              : `Recording (${recordDurationSec} seconds)`}
          </div>
        </div>
      ) : (
        <>
          {/* Mic Button */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
            <div style={{ fontSize: '20px', fontWeight: '600', color: '#f0f4f8', marginBottom: '20px' }}>
              Tap to Recognize
            </div>
            <div
              onClick={startRecognition}
              style={{
                width: '168px',
                height: '168px',
                borderRadius: '50%',
                background: '#1a2230',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                boxShadow: '0 0 0 0 rgba(0, 201, 167, 0.7)',
                animation: 'pulse 2s infinite'
              }}
            >
              <MicIcon />
            </div>
          </div>

          {/* Search Button */}
          <div
            onClick={() => setShowSearch(true)}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: '#1a2230',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              margin: '0 auto 30px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
            }}
          >
            <SearchIcon />
          </div>
        </>
      )}

      {/* History Card */}
      {history.length > 0 && (
        <div style={{
          background: '#1a2230',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8', marginBottom: '15px' }}>
            Recently Recognized
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ fontSize: '24px', marginRight: '15px' }}>{history[0].emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#f0f4f8' }}>{history[0].name}</div>
              <div style={{ fontSize: '14px', color: '#a0aec0' }}>{history[0].artist}</div>
            </div>
            <div
              onClick={() => openYouTube(`${history[0].name} ${history[0].artist}`)}
              style={{
                background: '#00c9a7',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer'
              }}
            >
              <YouTubeIcon />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderLibraryScreen = () => (
    <div style={{ padding: '20px', height: 'calc(100vh - 80px)', overflowY: 'auto' }}>
      {/* Top Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div style={{ fontSize: '24px', fontWeight: '700', color: '#f0f4f8' }}>Your Library</div>
        <div
          onClick={() => setShowSettings(true)}
          style={{ cursor: 'pointer' }}
        >
          <SettingsGearIcon />
        </div>
      </div>

      {/* Library Sections */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8' }}>Songs</div>
          <div style={{ fontSize: '16px', color: '#a0aec0' }}>{history.length} songs</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8' }}>Artists</div>
          <div style={{ fontSize: '16px', color: '#a0aec0' }}>12 artists</div>
        </div>

        <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8', marginBottom: '20px' }}>Playlists For You</div>
      </div>

      {/* Explore Chips */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8', marginBottom: '15px' }}>Explore</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {['Coke Studio', 'Qawwali', 'Punjabi Folk', 'OST', 'Indie'].map((chip, index) => (
            <div
              key={index}
              style={{
                background: '#1a2230',
                borderRadius: '20px',
                padding: '8px 16px',
                fontSize: '14px',
                color: '#f0f4f8',
                cursor: 'pointer'
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Recognitions */}
      <div>
        <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8', marginBottom: '15px' }}>Recently Recognized</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          {history.slice(0, 8).map((song, index) => (
            <div
              key={index}
              style={{
                background: '#1a2230',
                borderRadius: '12px',
                padding: '15px',
                cursor: 'pointer'
              }}
            >
              <div style={{ fontSize: '20px', marginBottom: '10px' }}>{song.emoji}</div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#f0f4f8', marginBottom: '5px' }}>{song.name}</div>
              <div style={{ fontSize: '12px', color: '#a0aec0', marginBottom: '4px' }}>{song.artist}</div>
              <div style={{ fontSize: '11px', color: '#718096' }}>{song.date} · {song.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderChartsScreen = () => (
    <div style={{ padding: '20px', height: 'calc(100vh - 80px)', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ fontSize: '24px', fontWeight: '700', color: '#f0f4f8' }}>Charts</div>
        <div style={{ fontSize: '16px', color: '#a0aec0' }}>Trending in Pakistan</div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', overflowX: 'auto' }}>
        {['Pakistan', 'Pop', 'Qawwali', 'Folk', 'Drama OST'].map((tab) => (
          <div
            key={tab}
            onClick={() => setActiveChartTab(tab)}
            style={{
              background: activeChartTab === tab ? '#00c9a7' : '#1a2230',
              borderRadius: '20px',
              padding: '8px 16px',
              fontSize: '14px',
              color: activeChartTab === tab ? '#080c10' : '#f0f4f8',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {tab}
          </div>
        ))}
      </div>

      {/* Chart List */}
      <div>
        {chartsData[activeChartTab]?.map((song) => (
          <div
            key={song.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '15px 0',
              borderBottom: '1px solid #1a2230'
            }}
          >
            <div style={{ width: '30px', fontSize: '16px', fontWeight: '600', color: '#f0f4f8' }}>
              {song.rank}
            </div>
            <div style={{ fontSize: '24px', margin: '0 15px' }}>{song.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#f0f4f8' }}>{song.name}</div>
              <div style={{ fontSize: '14px', color: '#a0aec0' }}>{song.artist}</div>
            </div>
            <div
              onClick={() => openYouTube(`${song.name} ${song.artist}`)}
              style={{
                background: '#00c9a7',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer'
              }}
            >
              <YouTubeIcon />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettingsScreen = () => (
    <div style={{ padding: '20px', height: 'calc(100vh - 80px)', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div style={{ fontSize: '24px', fontWeight: '700', color: '#f0f4f8' }}>Settings</div>
        <div
          onClick={() => setShowSettings(false)}
          style={{ fontSize: '16px', color: '#00c9a7', cursor: 'pointer' }}
        >
          Done
        </div>
      </div>

      {/* More Ways to Recognize */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8', marginBottom: '15px' }}>
          More Ways to Recognize
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '15px',
            background: '#1a2230',
            borderRadius: '12px',
            marginBottom: '10px'
          }}
        >
          <div style={{ fontSize: '16px', color: '#f0f4f8' }}>Vibrate on result</div>
          <div
            onClick={() => toggleSetting('vibrateOnResult')}
            style={{
              width: '50px',
              height: '26px',
              background: settings.vibrateOnResult ? '#00c9a7' : '#4a5568',
              borderRadius: '13px',
              position: 'relative',
              cursor: 'pointer'
            }}
          >
            <div
              style={{
                width: '22px',
                height: '22px',
                background: '#f0f4f8',
                borderRadius: '50%',
                position: 'absolute',
                top: '2px',
                left: settings.vibrateOnResult ? '26px' : '2px',
                transition: 'left 0.2s'
              }}
            />
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '15px',
            background: '#1a2230',
            borderRadius: '12px'
          }}
        >
          <div style={{ fontSize: '16px', color: '#f0f4f8' }}>Auto-recognize on open</div>
          <div
            onClick={() => toggleSetting('autoRecognize')}
            style={{
              width: '50px',
              height: '26px',
              background: settings.autoRecognize ? '#00c9a7' : '#4a5568',
              borderRadius: '13px',
              position: 'relative',
              cursor: 'pointer'
            }}
          >
            <div
              style={{
                width: '22px',
                height: '22px',
                background: '#f0f4f8',
                borderRadius: '50%',
                position: 'absolute',
                top: '2px',
                left: settings.autoRecognize ? '26px' : '2px',
                transition: 'left 0.2s'
              }}
            />
          </div>
        </div>
      </div>

      {/* Music App Preference */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8', marginBottom: '15px' }}>
          Music App Preference
        </div>
        <div
          style={{
            padding: '15px',
            background: '#1a2230',
            borderRadius: '12px'
          }}
        >
          <select
            value={settings.musicApp}
            onChange={(e) => updateSetting('musicApp', e.target.value)}
            style={{
              width: '100%',
              background: '#080c10',
              border: '1px solid #4a5568',
              borderRadius: '8px',
              padding: '10px',
              color: '#f0f4f8',
              fontSize: '16px'
            }}
          >
            <option value="youtube">YouTube</option>
            <option value="spotify">Spotify</option>
            <option value="jiosaavn">JioSaavn</option>
          </select>
        </div>
      </div>

      {/* App Preferences */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8', marginBottom: '15px' }}>
          App Preferences
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '15px',
            background: '#1a2230',
            borderRadius: '12px',
            marginBottom: '10px'
          }}
        >
          <div style={{ fontSize: '16px', color: '#f0f4f8' }}>Dark Theme</div>
          <div
            onClick={() => updateSetting('theme', settings.theme === 'dark' ? 'light' : 'dark')}
            style={{
              width: '50px',
              height: '26px',
              background: settings.theme === 'dark' ? '#00c9a7' : '#4a5568',
              borderRadius: '13px',
              position: 'relative',
              cursor: 'pointer'
            }}
          >
            <div
              style={{
                width: '22px',
                height: '22px',
                background: '#f0f4f8',
                borderRadius: '50%',
                position: 'absolute',
                top: '2px',
                left: settings.theme === 'dark' ? '26px' : '2px',
                transition: 'left 0.2s'
              }}
            />
          </div>
        </div>
        <div
          style={{
            padding: '15px',
            background: '#1a2230',
            borderRadius: '12px',
            marginBottom: '10px'
          }}
        >
          <div style={{ fontSize: '16px', color: '#f0f4f8', marginBottom: '10px' }}>Language</div>
          <select
            value={settings.language}
            onChange={(e) => updateSetting('language', e.target.value)}
            style={{
              width: '100%',
              background: '#080c10',
              border: '1px solid #4a5568',
              borderRadius: '8px',
              padding: '10px',
              color: '#f0f4f8',
              fontSize: '16px'
            }}
          >
            <option value="english">English</option>
            <option value="urdu">Urdu</option>
          </select>
        </div>
        <div
          style={{
            padding: '15px',
            background: '#1a2230',
            borderRadius: '12px',
            marginBottom: '10px'
          }}
        >
          <div style={{ fontSize: '16px', color: '#f0f4f8', marginBottom: '10px' }}>History Limit</div>
          <select
            value={settings.historyLimit}
            onChange={(e) => updateSetting('historyLimit', e.target.value)}
            style={{
              width: '100%',
              background: '#080c10',
              border: '1px solid #4a5568',
              borderRadius: '8px',
              padding: '10px',
              color: '#f0f4f8',
              fontSize: '16px'
            }}
          >
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
            <option value="unlimited">Unlimited</option>
          </select>
        </div>
        <div
          onClick={clearHistory}
          style={{
            padding: '15px',
            background: '#1a2230',
            borderRadius: '12px',
            textAlign: 'center',
            color: '#f0f4f8',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          Clear all history
        </div>
      </div>

      {/* About */}
      <div>
        <div style={{ fontSize: '18px', fontWeight: '600', color: '#f0f4f8', marginBottom: '15px' }}>
          About
        </div>
        <div
          style={{
            padding: '15px',
            background: '#1a2230',
            borderRadius: '12px'
          }}
        >
          <div style={{ fontSize: '16px', color: '#f0f4f8', marginBottom: '5px' }}>App version: 1.0.0</div>
          <div style={{ fontSize: '14px', color: '#a0aec0' }}>Made in Pakistan 🇵🇰</div>
        </div>
      </div>
    </div>
  );

  const renderSearchOverlay = () => (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: '#080c10',
      zIndex: 1000,
      padding: '20px',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search songs, artists..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          style={{
            flex: 1,
            background: '#1a2230',
            border: 'none',
            borderRadius: '8px',
            padding: '15px',
            color: '#f0f4f8',
            fontSize: '16px',
            marginRight: '10px'
          }}
        />
        <button
          onClick={handleSearch}
          style={{
            background: '#00c9a7',
            border: 'none',
            borderRadius: '8px',
            padding: '15px 20px',
            color: '#080c10',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          Search
        </button>
        <button
          onClick={() => {
            setShowSearch(false);
            setSearchQuery('');
            setSearchResults([]);
          }}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#f0f4f8',
            fontSize: '16px',
            marginLeft: '10px',
            cursor: 'pointer'
          }}
        >
          Cancel
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {searchResults.length > 0 ? (
          searchResults.map((song, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '15px 0',
                borderBottom: '1px solid #1a2230'
              }}
            >
              <div style={{ fontSize: '24px', margin: '0 15px' }}>{song.emoji || '🎵'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#f0f4f8' }}>{song.name}</div>
                <div style={{ fontSize: '14px', color: '#a0aec0' }}>{song.artist}</div>
              </div>
              <div
                onClick={() => openYouTube(`${song.name} ${song.artist}`)}
                style={{
                  background: '#00c9a7',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer'
                }}
              >
                <YouTubeIcon />
              </div>
            </div>
          ))
        ) : searchQuery ? (
          <div style={{
            textAlign: 'center',
            padding: '50px 0',
            color: '#a0aec0',
            fontSize: '16px'
          }}>
            No results found. Try a different search term.
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '50px 0',
            color: '#a0aec0',
            fontSize: '16px'
          }}>
            Search for songs, artists, or albums
          </div>
        )}
      </div>
    </div>
  );

  const renderResultOverlay = () => (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(8, 12, 16, 0.95)',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{ fontSize: '24px', fontWeight: '700', color: '#f0f4f8', marginBottom: '10px' }}>
        Song Found!
      </div>
      <div style={{ fontSize: '64px', marginBottom: '20px' }}>{recognizedSong?.emoji}</div>
      <div style={{ fontSize: '24px', fontWeight: '600', color: '#f0f4f8', marginBottom: '10px' }}>
        {recognizedSong?.name}
      </div>
      <div style={{ fontSize: '18px', color: '#a0aec0', marginBottom: '5px' }}>
        {recognizedSong?.artist}
      </div>
      <div style={{ fontSize: '16px', color: '#a0aec0', marginBottom: '10px' }}>
        {recognizedSong?.album}
      </div>
      <div style={{ fontSize: '14px', color: '#718096', marginBottom: '30px' }}>
        {recognizedSong?.date} at {recognizedSong?.time}
      </div>
      <div style={{ display: 'flex', gap: '15px' }}>
        <div
          onClick={() => openYouTube(`${recognizedSong?.name} ${recognizedSong?.artist}`)}
          style={{
            background: '#00c9a7',
            borderRadius: '8px',
            padding: '15px 30px',
            color: '#080c10',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          Play on YouTube
        </div>
        <div
          onClick={() => {
            setShowResult(false);
            setRecognizedSong(null);
          }}
          style={{
            background: '#1a2230',
            borderRadius: '8px',
            padding: '15px 30px',
            color: '#f0f4f8',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          Done
        </div>
      </div>
    </div>
  );

  const renderNotFoundOverlay = () => (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(8, 12, 16, 0.95)',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{ fontSize: '24px', fontWeight: '700', color: '#f0f4f8', marginBottom: '10px' }}>
        Song Not Found
      </div>
      <div style={{ fontSize: '64px', marginBottom: '20px' }}>😔</div>
      <div style={{ fontSize: '18px', color: '#a0aec0', marginBottom: '30px', textAlign: 'center', maxWidth: '320px', lineHeight: 1.5 }}>
        We couldn't identify the song. Hold your phone near the speaker, reduce background noise, and let the full recording finish.
      </div>
      <div style={{ display: 'flex', gap: '15px' }}>
        <div
          onClick={() => {
            setShowNotFound(false);
            setShowSearch(true);
          }}
          style={{
            background: '#00c9a7',
            borderRadius: '8px',
            padding: '15px 30px',
            color: '#080c10',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          Search Manually
        </div>
        <div
          onClick={() => setShowNotFound(false)}
          style={{
            background: '#1a2230',
            borderRadius: '8px',
            padding: '15px 30px',
            color: '#f0f4f8',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          Try Again
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      background: '#080c10',
      color: '#f0f4f8',
      minHeight: '100vh',
      fontFamily: "'Outfit', sans-serif",
      position: 'relative'
    }}>
      {/* Global Styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Outfit', sans-serif;
        }

        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(0, 201, 167, 0.7);
          }
          70% {
            box-shadow: 0 0 0 15px rgba(0, 201, 167, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(0, 201, 167, 0);
          }
        }

        @keyframes wave {
          0%, 40%, 100% {
            transform: scaleY(1);
          }
          20% {
            transform: scaleY(2);
          }
        }
      `}</style>

      {/* Main Content */}
      {!showSettings ? (
        <>
          {currentScreen === 'home' && renderHomeScreen()}
          {currentScreen === 'library' && renderLibraryScreen()}
          {currentScreen === 'charts' && renderChartsScreen()}
        </>
      ) : (
        renderSettingsScreen()
      )}

      {/* Search Overlay */}
      {showSearch && renderSearchOverlay()}

      {/* Result Overlay */}
      {showResult && renderResultOverlay()}

      {/* Not Found Overlay */}
      {showNotFound && renderNotFoundOverlay()}

      {/* Bottom Navigation */}
      {!showSettings && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#1a2230',
          display: 'flex',
          justifyContent: 'space-around',
          padding: '15px 0',
          borderTop: '1px solid #2d3748'
        }}>
          <div
            onClick={() => setCurrentScreen('home')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              opacity: currentScreen === 'home' ? 1 : 0.6
            }}
          >
            <HomeIcon />
            <div style={{ fontSize: '12px', marginTop: '4px' }}>Home</div>
          </div>
          <div
            onClick={() => setCurrentScreen('library')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              opacity: currentScreen === 'library' ? 1 : 0.6
            }}
          >
            <LibraryIcon />
            <div style={{ fontSize: '12px', marginTop: '4px' }}>Library</div>
          </div>
          <div
            onClick={() => setCurrentScreen('charts')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              opacity: currentScreen === 'charts' ? 1 : 0.6
            }}
          >
            <ChartsIcon />
            <div style={{ fontSize: '12px', marginTop: '4px' }}>Charts</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;