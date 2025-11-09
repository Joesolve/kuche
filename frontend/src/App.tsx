import React, { useState } from 'react';
import { Mic, Volume2, Video, FileText, Upload, Download, Settings } from 'lucide-react';
import TextToSpeech from './components/TextToSpeech';
import SpeechToText from './components/SpeechToText';
import ScreenRecorder from './components/ScreenRecorder';
import FileProcessor from './components/FileProcessor';
import './App.css';

type TabType = 'tts' | 'stt' | 'screen' | 'files';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('tts');
  const [language, setLanguage] = useState<'krio' | 'mende'>('krio');

  const tabs = [
    { id: 'tts' as TabType, label: 'Text to Speech', icon: Volume2 },
    { id: 'stt' as TabType, label: 'Speech to Text', icon: Mic },
    { id: 'screen' as TabType, label: 'Screen Record', icon: Video },
    { id: 'files' as TabType, label: 'File Processing', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-yellow-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">SL</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SaloneLang</h1>
                <p className="text-sm text-gray-600">Sierra Leonean Language Platform</p>
              </div>
            </div>
            
            {/* Language Selector */}
            <div className="flex items-center space-x-4">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'krio' | 'mende')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="krio">Krio</option>
                <option value="mende">Mende</option>
              </select>
              
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Settings className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm
                      transition-colors duration-200 flex items-center justify-center space-x-2
                      ${isActive
                        ? 'border-green-600 text-green-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'tts' && <TextToSpeech language={language} />}
            {activeTab === 'stt' && <SpeechToText language={language} />}
            {activeTab === 'screen' && <ScreenRecorder language={language} />}
            {activeTab === 'files' && <FileProcessor language={language} />}
          </div>
        </div>

        {/* Info Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoCard
            icon={<Upload className="w-6 h-6 text-green-600" />}
            title="Easy Upload"
            description="Upload text files, audio files, or record directly in your browser"
          />
          <InfoCard
            icon={<Volume2 className="w-6 h-6 text-yellow-600" />}
            title="Natural Voices"
            description="High-quality text-to-speech in Krio and Mende with multiple voice options"
          />
          <InfoCard
            icon={<Download className="w-6 h-6 text-blue-600" />}
            title="Export Anywhere"
            description="Download audio files, transcriptions, and integrate with your apps via API"
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">About</h3>
              <p className="text-sm text-gray-600">
                Digitizing Sierra Leonean languages for accessible technology and inclusive digital services.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Resources</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="/docs" className="hover:text-green-600">API Documentation</a></li>
                <li><a href="/integrations" className="hover:text-green-600">Integrations</a></li>
                <li><a href="/contribute" className="hover:text-green-600">Contribute Data</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Contact</h3>
              <p className="text-sm text-gray-600">
                Email: info@salonelang.sl<br />
                Made with ❤️ in Sierra Leone
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function InfoCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>
    </div>
  );
}

export default App;
