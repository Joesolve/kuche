import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Upload, Loader2, Copy, Download } from 'lucide-react';
import axios from 'axios';

interface SpeechToTextProps {
  language: 'krio' | 'mende';
}

const SpeechToText: React.FC<SpeechToTextProps> = ({ language }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        await transcribeAudio(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      formData.append('language', language);

      const response = await axios.post('/api/v1/stt/transcribe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setTranscription(response.data.text);
      setConfidence(response.data.confidence);
    } catch (error) {
      console.error('Error transcribing audio:', error);
      alert('Failed to transcribe audio. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    await transcribeAudio(file);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcription);
    alert('Transcription copied to clipboard!');
  };

  const downloadTranscription = () => {
    const blob = new Blob([transcription], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transcription-${language}-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
          <Mic className="w-6 h-6 text-green-600" />
          <span>Speech to Text</span>
        </h2>
        <p className="text-gray-600 mt-1">
          Convert spoken {language === 'krio' ? 'Krio' : 'Mende'} into written text
        </p>
      </div>

      {/* Recording Controls */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-8 border border-green-200">
        <div className="flex flex-col items-center space-y-6">
          {/* Recording Button */}
          <div className="relative">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing}
              className={`
                w-24 h-24 rounded-full flex items-center justify-center
                transition-all duration-300 shadow-lg
                ${isRecording
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                  : 'bg-green-600 hover:bg-green-700'
                }
                ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
                text-white
              `}
            >
              {isRecording ? (
                <Square className="w-10 h-10" />
              ) : (
                <Mic className="w-10 h-10" />
              )}
            </button>
            
            {isRecording && (
              <div className="absolute -inset-2 border-4 border-red-500 rounded-full animate-ping opacity-75" />
            )}
          </div>

          {/* Status */}
          <div className="text-center">
            {isProcessing ? (
              <div className="flex items-center space-x-2 text-blue-700">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="font-medium">Processing audio...</span>
              </div>
            ) : isRecording ? (
              <div>
                <p className="text-2xl font-bold text-red-600">{formatTime(recordingTime)}</p>
                <p className="text-sm text-gray-600 mt-1">Recording in progress</p>
              </div>
            ) : (
              <div>
                <p className="text-lg font-semibold text-gray-900">Click to start recording</p>
                <p className="text-sm text-gray-600 mt-1">Speak clearly in {language === 'krio' ? 'Krio' : 'Mende'}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* File Upload */}
      <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-8 text-center hover:border-green-400 transition-colors">
        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <label className="cursor-pointer">
          <span className="text-lg font-medium text-gray-900">Upload Audio File</span>
          <p className="text-sm text-gray-600 mt-1">
            Support for WAV, MP3, M4A, OGG (Max 10MB)
          </p>
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            disabled={isProcessing || isRecording}
            className="hidden"
          />
          <button
            disabled={isProcessing || isRecording}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Choose File
          </button>
        </label>
      </div>

      {/* Transcription Result */}
      {transcription && (
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Transcription</h3>
            <div className="flex items-center space-x-2">
              {confidence !== null && (
                <span className="text-sm text-gray-600">
                  Confidence: {(confidence * 100).toFixed(1)}%
                </span>
              )}
              <button
                onClick={copyToClipboard}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Copy to clipboard"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                onClick={downloadTranscription}
                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                title="Download transcription"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">
              {transcription}
            </p>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2">🎤 Recording Tips:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Speak clearly and at a moderate pace</li>
          <li>• Minimize background noise for better accuracy</li>
          <li>• Keep recordings under 2 minutes for optimal processing</li>
          <li>• Use a good quality microphone if available</li>
        </ul>
      </div>
    </div>
  );
};

export default SpeechToText;
