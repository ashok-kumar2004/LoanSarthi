import { X, Loader2, AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  isLoading?: boolean;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  isLoading = false,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger'
}: ConfirmModalProps) => {
  if (!isOpen) return null;

  const getColors = () => {
    switch (type) {
      case 'danger': return 'bg-rose-600 hover:bg-rose-700 text-white';
      case 'warning': return 'bg-amber-500 hover:bg-amber-600 text-white';
      case 'info': return 'bg-blue-600 hover:bg-blue-700 text-white';
      default: return 'bg-primary hover:bg-primary/90 text-primary-foreground';
    }
  };

  const getIconColor = () => {
    switch (type) {
      case 'danger': return 'text-rose-600 bg-rose-100';
      case 'warning': return 'text-amber-500 bg-amber-100';
      case 'info': return 'text-blue-600 bg-blue-100';
      default: return 'text-primary bg-primary/20';
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4">
      <div className="bg-background border border-border rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <div className="flex justify-center mb-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getIconColor()}`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-center text-foreground mb-2">{title}</h3>
          <p className="text-center text-muted-foreground text-sm">{message}</p>
        </div>
        
        <div className="flex border-t border-border bg-secondary/30">
          <button 
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 py-3 text-sm font-medium text-foreground hover:bg-secondary/80 transition-colors disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button 
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center ${getColors()} disabled:opacity-70`}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
