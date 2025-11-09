import React, { useState, useRef, useEffect } from 'react';
import { Video, Square, Download, Mic, MicOff, Monitor, Loader2 } from 'lucide-react';

interface ScreenRecorderProps {
  language: 'krio' | 'mende';
}

const ScreenRecorder: React.FC<ScreenRecorderProps> = ({ language }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [includeAudio, setIncludeAudio] = useState(true);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      // Request screen capture
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: 'screen' as any },
        audio: false
      });

      let combinedStream = displayStream;

      // Add microphone audio if enabled
      if (includeAudio) {
        try {
          const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const audioTrack = audioStream.getAudioTracks()[0];
          combinedStream.addTrack(audioTrack);
        } catch (error) {
          console.warn('Could not access microphone:', error);
          alert('Proceeding without audio narration');
        }
      }

      streamRef.current = combinedStream;
      chunksRef.current = [];

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp9',
      });

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);

        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      };

      // Stop recording if user stops sharing screen
      combinedStream.getVideoTracks()[0].onended = () => {
        if (isRecording) {
          stopRecording();
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error starting screen recording:', error);
      alert('Unable to start screen recording. Please check permissions.');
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

  const downloadVideo = () => {
    if (!videoUrl) return;

    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `screen-recording-${Date.now()}.webm`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
          <Video className="w-6 h-6 text-green-600" />
          <span>Screen Recording</span>
        </h2>
        <p className="text-gray-600 mt-1">
          Record your screen with optional audio narration in {language === 'krio' ? 'Krio' : 'Mende'}
        </p>
      </div>

      {/* Recording Options */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Recording Options</h3>
        
        <div className="space-y-4">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAudio}
              onChange={(e) => setIncludeAudio(e.target.checked)}
              disabled={isRecording}
              className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500"
            />
            <div className="flex items-center space-x-2">
              {includeAudio ? (
                <Mic className="w-5 h-5 text-green-600" />
              ) : (
                <MicOff className="w-5 h-5 text-gray-400" />
              )}
              <span className="text-gray-900">
                Include microphone audio ({language === 'krio' ? 'Krio' : 'Mende'} narration)
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Recording Controls */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-8 border border-purple-200">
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
                  : 'bg-purple-600 hover:bg-purple-700'
                }
                ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
                text-white
              `}
            >
              {isRecording ? (
                <Square className="w-10 h-10" />
              ) : (
                <Monitor className="w-10 h-10" />
              )}
            </button>
            
            {isRecording && (
              <div className="absolute -inset-2 border-4 border-red-500 rounded-full animate-ping opacity-75" />
            )}
          </div>

          {/* Status */}
          <div className="text-center">
            {isRecording ? (
              <div>
                <p className="text-2xl font-bold text-red-600">{formatTime(recordingTime)}</p>
                <p className="text-sm text-gray-600 mt-1">Recording in progress</p>
                <p className="text-xs text-gray-500 mt-1">Click stop or close screen share to end</p>
              </div>
            ) : (
              <div>
                <p className="text-lg font-semibold text-gray-900">Click to start screen recording</p>
                <p className="text-sm text-gray-600 mt-1">
                  You'll be prompted to select which screen/window to share
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Video Preview */}
      {videoUrl && (
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Recorded Video</h3>
            <button
              onClick={downloadVideo}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Video</span>
            </button>
          </div>

          <video
            src={videoUrl}
            controls
            className="w-full rounded-lg bg-black"
          />

          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              💡 Your screen recording is ready! You can play it back or download it to your device.
            </p>
          </div>
        </div>
      )}

      {/* Use Cases */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-2">📹 Great for:</h4>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Creating educational tutorials in local languages</li>
          <li>• Government service demonstrations</li>
          <li>• Software training videos for non-English speakers</li>
          <li>• Customer support walkthroughs</li>
          <li>• Product demonstrations for local businesses</li>
        </ul>
      </div>

      {/* Browser Compatibility */}
      <div className="bg-gray-100 border border-gray-300 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-2">⚙️ Browser Support:</h4>
        <p className="text-sm text-gray-700">
          Screen recording works best in Chrome, Edge, and Firefox. Safari may have limited support.
          Make sure to allow screen sharing permissions when prompted.
        </p>
      </div>
    </div>
  );
};

export default ScreenRecorder;
