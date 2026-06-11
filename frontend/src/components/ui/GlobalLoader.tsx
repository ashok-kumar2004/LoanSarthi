import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface GlobalLoaderProps {
  isOpen: boolean;
  message?: string;
}

const GlobalLoader = ({ isOpen, message = 'Loading...' }: GlobalLoaderProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-background border border-border p-6 rounded-3xl shadow-2xl flex flex-col items-center animate-in zoom-in-95 duration-500">
        <div className="w-16 h-16 relative flex items-center justify-center mb-4">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
        <h3 className="text-xl font-bold text-foreground tracking-tight">{message}</h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-xs text-center">Please wait while we process this securely.</p>
      </div>
    </div>
  );
};

export default GlobalLoader;
