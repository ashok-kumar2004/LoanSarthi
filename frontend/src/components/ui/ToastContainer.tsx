import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface ToastContainerProps {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

const ToastContainer = ({ toasts, removeToast }: ToastContainerProps) => {
  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-4 pointer-events-none">
      {toasts.map((toast) => (
        <div 
          key={toast.id}
          className="pointer-events-auto w-80 md:w-96 bg-background border border-border shadow-2xl rounded-2xl overflow-hidden animate-in slide-in-from-right-8 fade-in duration-300"
        >
          <div className="flex p-4 items-start gap-3 relative">
            {toast.type === 'success' && <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />}
            {toast.type === 'error' && <AlertTriangle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />}
            {toast.type === 'info' && <Info className="w-6 h-6 text-blue-500 shrink-0 mt-0.5" />}
            
            <div className="flex-1 pr-6">
              <h4 className="text-sm font-bold text-foreground">{toast.title}</h4>
              <p className="text-xs text-muted-foreground mt-1">{toast.message}</p>
            </div>
            
            <button 
              onClick={() => removeToast(toast.id)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="h-1 w-full bg-secondary/50">
            <div 
              className={`h-full animate-[shrink_5s_linear_forwards] ${
                toast.type === 'success' ? 'bg-emerald-500' :
                toast.type === 'error' ? 'bg-rose-500' : 'bg-blue-500'
              }`}
              style={{ transformOrigin: 'left' }}
            />
          </div>
        </div>
      ))}
      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};

export default ToastContainer;
