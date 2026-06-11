import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, X, CheckCircle, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '@clerk/clerk-react';
import { cn } from '../lib/utils';
import { usePopup } from '../contexts/PopupContext';

interface FileUploadProps {
  onAnalysisComplete?: (data: any, docId?: string) => void;
  onClear?: () => void;
}

const FileUpload = ({ onAnalysisComplete, onClear }: FileUploadProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getToken } = useAuth();
  const { toast } = usePopup();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setUploadComplete(false);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setError(null);
    
    try {
      const token = await getToken();
      const res = await api.uploadDocument(file, token);
      setUploadComplete(true);
      toast.success('Analysis Complete', 'Your document has been successfully processed.');
      if (onAnalysisComplete && res.analysis) {
        onAnalysisComplete(res.analysis, res.documentId);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to upload document');
      toast.error('Upload Failed', err.message || 'Could not upload the document.');
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setUploadComplete(false);
    setError(null);
    if (onClear) onClear();
  };

  return (
    <div className="w-full">
      {error && (
        <div className="mb-4 p-3 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}
      {!file ? (
        <div 
          {...getRootProps()} 
          className={cn(
            "relative overflow-hidden border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-500 ease-out group",
            isDragActive 
              ? "border-primary bg-primary/5 shadow-[0_0_30px_rgba(99,102,241,0.1)]" 
              : "border-border hover:border-primary/50 hover:bg-secondary/50"
          )}
        >
          {/* Animated glowing background on hover/drag */}
          <div className={cn("absolute inset-0 bg-gradient-to-br from-primary/5 to-blue-500/5 opacity-0 transition-opacity duration-500 pointer-events-none", isDragActive ? "opacity-100" : "group-hover:opacity-100")} />
          
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center space-y-6 relative z-10">
            <div className="relative">
              <div className={cn("absolute inset-0 bg-primary blur-xl opacity-20 rounded-full transition-opacity duration-500", isDragActive ? "animate-pulse-glow opacity-40" : "group-hover:opacity-30")} />
              <div className="w-20 h-20 bg-background border border-border rounded-full flex items-center justify-center relative shadow-xl transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-2">
                <UploadCloud className={cn("w-10 h-10 transition-colors duration-500", isDragActive ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-xl font-bold text-foreground tracking-tight">
                {isDragActive ? "Drop to awaken AI" : "Drag & Drop PDF here"}
              </p>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
                or <span className="text-primary font-semibold group-hover:underline">browse files</span> from your computer to start the magic.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-8 relative overflow-hidden group">
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-50 pointer-events-none" />
          
          <div className="flex items-center justify-between mb-8 relative z-10">
            <div className="flex items-center space-x-5">
              <div className="relative">
                <div className="absolute inset-0 bg-rose-500 blur-md opacity-20 rounded-2xl" />
                <div className="w-14 h-14 bg-background border border-border rounded-2xl flex items-center justify-center relative shadow-lg">
                  <FileText className="w-7 h-7 text-rose-500" />
                </div>
              </div>
              <div>
                <p className="font-bold text-foreground text-lg tracking-tight truncate max-w-xs">{file.name}</p>
                <p className="text-sm text-muted-foreground font-medium mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB • PDF Document</p>
              </div>
            </div>
            {!isUploading && !uploadComplete && (
               <button onClick={removeFile} className="p-2.5 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all duration-300">
                 <X className="w-6 h-6" />
               </button>
            )}
            {uploadComplete && (
               <div className="flex items-center space-x-2 text-emerald-600 bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20 font-semibold">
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
                 className={cn(
                   "w-full py-4 rounded-2xl font-bold text-primary-foreground overflow-hidden transition-all duration-300 relative",
                   isUploading ? "cursor-not-allowed opacity-80" : "hover:scale-[1.02]"
                 )}
               >
                 {/* Button BG */}
                 <div className="absolute inset-0 bg-primary" />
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
                 onClick={() => { setFile(null); setUploadComplete(false); if (onClear) onClear(); }}
                 className="w-full py-4 rounded-2xl font-bold text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-all duration-300 tracking-wide"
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
