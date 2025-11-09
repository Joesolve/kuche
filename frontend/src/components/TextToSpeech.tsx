import React, { useState, useRef } from 'react';
import { Play, Pause, Download, Volume2, Loader2 } from 'lucide-react';
import axios from 'axios';

interface TextToSpeechProps {
  language: 'krio' | 'mende';
}

const TextToSpeech: React.FC<TextToSpeechProps> = ({ language }) => {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState<'male' | 'female'>('male');
  const [speed, setSpeed] = useState(1.0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const exampleTexts = {
    krio: [
      'Kushɛ! Aw di bɔdi?',
      'A gladi fɔ mit yu.',
      'Wetin na yu nem?',
      'Tɛnki bɔku.',
    ],
    mende: [
      'Bua!',
      'Bi wɔsia?',
      'Nya huei ke bi.',
      'Baraka.',
    ],
  };

  const handleGenerate = async () => {
    if (!text.trim()) return;

    setIsGenerating(true);
    try {
      const response = await axios.post('/api/v1/tts/synthesize', {
        text: text,
        language: language,
        voice: voice,
        speed: speed,
      });

      // Convert base64 to blob URL
      const audioData = response.data.audio_data;
      const byteCharacters = atob(audioData);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      
      setAudioUrl(url);
    } catch (error) {
      console.error('Error generating speech:', error);
      alert('Failed to generate speech. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlayPause = () => {
    if (!audioRef.current || !audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleDownload = () => {
    if (!audioUrl) return;

    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = `salone-lang-${language}-${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const insertExample = (example: string) => {
    setText(example);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
          <Volume2 className="w-6 h-6 text-green-600" />
          <span>Text to Speech</span>
        </h2>
        <p className="text-gray-600 mt-1">
          Convert written {language === 'krio' ? 'Krio' : 'Mende'} text into natural-sounding speech
        </p>
      </div>

      {/* Example Phrases */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Example Phrases:</h3>
        <div className="flex flex-wrap gap-2">
          {exampleTexts[language].map((example, index) => (
            <button
              key={index}
              onClick={() => insertExample(example)}
              className="px-3 py-1 bg-white border border-blue-300 rounded-full text-sm text-blue-700 hover:bg-blue-100 transition-colors"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Text Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Enter Text in {language === 'krio' ? 'Krio' : 'Mende'}
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Type or paste your ${language === 'krio' ? 'Krio' : 'Mende'} text here...`}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
          rows={6}
        />
        <div className="mt-1 text-sm text-gray-500">
          {text.length} characters
        </div>
      </div>

      {/* Voice Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Voice
          </label>
          <select
            value={voice}
            onChange={(e) => setVoice(e.target.value as 'male' | 'female')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="male">Male Voice</option>
            <option value="female">Female Voice</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Speed: {speed}x
          </label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Slower</span>
            <span>Faster</span>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={!text.trim() || isGenerating}
        className="w-full py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Generating Speech...</span>
          </>
        ) : (
          <>
            <Volume2 className="w-5 h-5" />
            <span>Generate Speech</span>
          </>
        )}
      </button>

      {/* Audio Player */}
      {audioUrl && (
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Generated Audio</h3>
          
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />

          <div className="flex items-center space-x-4">
            <button
              onClick={handlePlayPause}
              className="p-4 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6 ml-0.5" />
              )}
            </button>

            <div className="flex-1">
              <div className="h-2 bg-gray-300 rounded-full overflow-hidden">
                <div className="h-full bg-green-600 rounded-full" style={{ width: '0%' }} />
              </div>
            </div>

            <button
              onClick={handleDownload}
              className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Download className="w-5 h-5" />
              <span className="hidden sm:inline">Download</span>
            </button>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-1">💡 Tips:</h4>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Use proper {language === 'krio' ? 'Krio' : 'Mende'} orthography for best results</li>
          <li>• Shorter sentences produce more natural-sounding speech</li>
          <li>• Try different voices to find your preference</li>
        </ul>
      </div>
    </div>
  );
};

export default TextToSpeech;
