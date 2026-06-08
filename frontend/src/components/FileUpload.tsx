import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, X, CheckCircle, Sparkles } from 'lucide-react';

const FileUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setUploadComplete(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const handleUpload = () => {
    if (!file) return;
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setUploadComplete(true);
    }, 2500);
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setUploadComplete(false);
  };

  return (
    <div className="w-full">
      {!file ? (
        <div 
          {...getRootProps()} 
          className={`relative overflow-hidden border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-500 ease-out group ${
            isDragActive 
              ? 'border-indigo-400 bg-indigo-500/10 shadow-[0_0_30px_rgba(99,102,241,0.2)]' 
              : 'border-slate-700 hover:border-indigo-500/50 hover:bg-white/5'
          }`}
        >
          {/* Animated glowing background on hover/drag */}
          <div className={`absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 transition-opacity duration-500 pointer-events-none ${isDragActive ? 'opacity-100' : 'group-hover:opacity-100'}`} />
          
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center space-y-6 relative z-10">
            <div className="relative">
              <div className={`absolute inset-0 bg-indigo-500 blur-xl opacity-40 rounded-full transition-opacity duration-500 ${isDragActive ? 'animate-pulse-glow opacity-80' : 'group-hover:opacity-60'}`} />
              <div className="w-20 h-20 bg-slate-900 border border-slate-700 rounded-full flex items-center justify-center relative shadow-xl transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-2">
                <UploadCloud className={`w-10 h-10 transition-colors duration-500 ${isDragActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-indigo-400'}`} />
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-xl font-bold text-white tracking-tight">
                {isDragActive ? "Drop to awaken AI" : "Drag & Drop PDF here"}
              </p>
              <p className="text-sm text-slate-400 max-w-xs mx-auto leading-relaxed">
                or <span className="text-indigo-400 font-semibold group-hover:underline">browse files</span> from your computer to start the magic.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-8 relative overflow-hidden group">
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-50 pointer-events-none" />
          
          <div className="flex items-center justify-between mb-8 relative z-10">
            <div className="flex items-center space-x-5">
              <div className="relative">
                <div className="absolute inset-0 bg-rose-500 blur-md opacity-40 rounded-2xl" />
                <div className="w-14 h-14 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl flex items-center justify-center relative shadow-lg">
                  <FileText className="w-7 h-7 text-rose-400" />
                </div>
              </div>
              <div>
                <p className="font-bold text-white text-lg tracking-tight truncate max-w-xs">{file.name}</p>
                <p className="text-sm text-slate-400 font-medium mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB • PDF Document</p>
              </div>
            </div>
            {!isUploading && !uploadComplete && (
              <button onClick={removeFile} className="p-2.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all duration-300">
                <X className="w-6 h-6" />
              </button>
            )}
            {uploadComplete && (
              <div className="flex items-center space-x-2 text-emerald-400 bg-emerald-400/10 px-4 py-2 rounded-xl border border-emerald-400/20 font-semibold">
                <CheckCircle className="w-5 h-5" />
                <span>Analyzed</span>
              </div>
            )}
          </div>
          
          <div className="relative z-10">
            {!uploadComplete ? (
              <button 
                onClick={handleUpload} 
                disabled={isUploading}
                className={`w-full py-4 rounded-2xl font-bold text-white overflow-hidden transition-all duration-300 relative ${
                  isUploading ? 'cursor-not-allowed opacity-80' : 'hover:scale-[1.02]'
                }`}
              >
                {/* Button BG */}
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600" />
                {/* Animated shimmer effect when uploading */}
                {isUploading && (
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)] -translate-x-full animate-[shimmer_1.5s_infinite]" />
                )}
                <div className="relative flex items-center justify-center space-x-3">
                  {isUploading ? (
                    <>
                      <Sparkles className="w-5 h-5 animate-spin" />
                      <span className="tracking-wide">AI is analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span className="tracking-wide">Start AI Analysis</span>
                    </>
                  )}
                </div>
              </button>
            ) : (
              <button 
                onClick={() => { setFile(null); setUploadComplete(false); }}
                className="w-full py-4 rounded-2xl font-bold text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all duration-300 tracking-wide"
              >
                Analyze Another Document
              </button>
            )}
          </div>
        </div>
      )}
      
      {/* Required keyframe for shimmer if not in CSS */}
      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default FileUpload;
