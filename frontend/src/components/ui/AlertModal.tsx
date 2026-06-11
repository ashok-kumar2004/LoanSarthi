import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'info';
  buttonText?: string;
}

const AlertModal = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  buttonText = 'OK'
}: AlertModalProps) => {
  if (!isOpen) return null;

  const getConfig = () => {
    switch (type) {
      case 'success': return { icon: CheckCircle, color: 'text-emerald-500 bg-emerald-100', btn: 'bg-emerald-500 hover:bg-emerald-600 text-white' };
      case 'error': return { icon: AlertCircle, color: 'text-rose-500 bg-rose-100', btn: 'bg-rose-500 hover:bg-rose-600 text-white' };
      case 'info': 
      default: 
        return { icon: Info, color: 'text-blue-500 bg-blue-100', btn: 'bg-blue-500 hover:bg-blue-600 text-white' };
    }
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4">
      <div className="bg-background border border-border rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex justify-end p-2">
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 pb-6 pt-2">
          <div className="flex justify-center mb-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center ${config.color}`}>
              <Icon className="w-7 h-7" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-center text-foreground mb-2">{title}</h3>
          <p className="text-center text-muted-foreground text-sm mb-6">{message}</p>
          
          <button 
            onClick={onClose}
            className={`w-full py-3 rounded-xl text-sm font-medium transition-colors shadow-sm ${config.btn}`}
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertModal;
