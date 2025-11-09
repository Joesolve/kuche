import React, { useState, useCallback } from 'react';
import { FileText, Upload, Download, Trash2, CheckCircle, Loader2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';

interface FileProcessorProps {
  language: 'krio' | 'mende';
}

interface ProcessedFile {
  id: string;
  name: string;
  status: 'pending' | 'processing' | 'complete' | 'error';
  audioUrl?: string;
  error?: string;
}

const FileProcessor: React.FC<FileProcessorProps> = ({ language }) => {
  const [files, setFiles] = useState<ProcessedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: ProcessedFile[] = acceptedFiles.map(file => ({
      id: `${file.name}-${Date.now()}`,
      name: file.name,
      status: 'pending' as const,
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    disabled: isProcessing,
  });

  const processFiles = async () => {
    setIsProcessing(true);

    for (const file of files) {
      if (file.status !== 'pending') continue;

      try {
        // Update status to processing
        setFiles(prev =>
          prev.map(f => f.id === file.id ? { ...f, status: 'processing' as const } : f)
        );

        // In a real implementation, you would:
        // 1. Extract text from the file
        // 2. Send to TTS API
        // 3. Get back audio URL

        // Simulating API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Update status to complete
        setFiles(prev =>
          prev.map(f =>
            f.id === file.id
              ? { ...f, status: 'complete' as const, audioUrl: 'dummy-url.mp3' }
              : f
          )
        );
      } catch (error) {
        console.error('Error processing file:', file.name, error);
        setFiles(prev =>
          prev.map(f =>
            f.id === file.id
              ? { ...f, status: 'error' as const, error: 'Failed to process file' }
              : f
          )
        );
      }
    }

    setIsProcessing(false);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const downloadAudio = (file: ProcessedFile) => {
    if (!file.audioUrl) return;
    // Implement download logic
    alert(`Downloading audio for ${file.name}`);
  };

  const downloadAll = () => {
    const completedFiles = files.filter(f => f.status === 'complete');
    if (completedFiles.length === 0) return;
    alert(`Downloading ${completedFiles.length} audio files`);
  };

  const clearAll = () => {
    setFiles([]);
  };

  const getStatusIcon = (status: ProcessedFile['status']) => {
    switch (status) {
      case 'pending':
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />;
      case 'processing':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'complete':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <div className="w-5 h-5 rounded-full bg-red-500" />;
    }
  };

  const getStatusColor = (status: ProcessedFile['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100';
      case 'processing':
        return 'bg-blue-50';
      case 'complete':
        return 'bg-green-50';
      case 'error':
        return 'bg-red-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
          <FileText className="w-6 h-6 text-green-600" />
          <span>File Processing</span>
        </h2>
        <p className="text-gray-600 mt-1">
          Convert text files to speech in {language === 'krio' ? 'Krio' : 'Mende'} (batch processing)
        </p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-12 text-center cursor-pointer
          transition-all duration-200
          ${isDragActive
            ? 'border-green-500 bg-green-50'
            : 'border-gray-300 hover:border-green-400 hover:bg-gray-50'
          }
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />
        <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        {isDragActive ? (
          <p className="text-lg font-medium text-green-700">Drop files here...</p>
        ) : (
          <div>
            <p className="text-lg font-medium text-gray-900 mb-2">
              Drag & drop files here, or click to browse
            </p>
            <p className="text-sm text-gray-600">
              Supported formats: .txt, .pdf, .docx (Max 5MB each)
            </p>
          </div>
        )}
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">
              Files ({files.length})
            </h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={clearAll}
                disabled={isProcessing}
                className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
              >
                Clear All
              </button>
              {files.some(f => f.status === 'complete') && (
                <button
                  onClick={downloadAll}
                  className="px-3 py-1 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors flex items-center space-x-1"
                >
                  <Download className="w-4 h-4" />
                  <span>Download All</span>
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {files.map(file => (
              <div
                key={file.id}
                className={`px-6 py-4 flex items-center justify-between ${getStatusColor(file.status)}`}
              >
                <div className="flex items-center space-x-4 flex-1">
                  {getStatusIcon(file.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.name}
                    </p>
                    {file.error && (
                      <p className="text-xs text-red-600 mt-1">{file.error}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {file.status === 'complete' && (
                    <button
                      onClick={() => downloadAudio(file)}
                      className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                      title="Download audio"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                  {file.status !== 'processing' && (
                    <button
                      onClick={() => removeFile(file.id)}
                      disabled={isProcessing}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Process Button */}
      {files.length > 0 && files.some(f => f.status === 'pending') && (
        <button
          onClick={processFiles}
          disabled={isProcessing}
          className="w-full py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Processing Files...</span>
            </>
          ) : (
            <>
              <FileText className="w-5 h-5" />
              <span>Process All Files</span>
            </>
          )}
        </button>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2">📄 File Processing:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Upload multiple text files for batch conversion to speech</li>
          <li>• Each file will be processed sequentially</li>
          <li>• Download individual audio files or all at once</li>
          <li>• Supported formats: Plain text (.txt), PDF (.pdf), Word documents (.docx)</li>
        </ul>
      </div>

      {/* Use Cases */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-2">💡 Perfect for:</h4>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Converting educational materials to audio format</li>
          <li>• Creating audio versions of government documents</li>
          <li>• Audiobooks in local languages</li>
          <li>• News articles and announcements</li>
          <li>• Training materials for non-literate populations</li>
        </ul>
      </div>
    </div>
  );
};

export default FileProcessor;
