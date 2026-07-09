import { createContext, useContext, useState, type ReactNode, useCallback } from 'react';
import GlobalLoader from '../components/ui/GlobalLoader';
import ToastContainer, { type Toast } from '../components/ui/ToastContainer';

interface PopupContextType {
  showLoader: (message?: string) => void;
  hideLoader: () => void;
  toast: {
    success: (title: string, message: string) => void;
    error: (title: string, message: string) => void;
    info: (title: string, message: string) => void;
  };
}

const PopupContext = createContext<PopupContextType | undefined>(undefined);

export const PopupProvider = ({ children }: { children: ReactNode }) => {
  const [loaderConfig, setLoaderConfig] = useState({ isOpen: false, message: '' });
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showLoader = useCallback((message = 'Loading...') => {
    setLoaderConfig({ isOpen: true, message });
  }, []);

  const hideLoader = useCallback(() => {
    setLoaderConfig(prev => ({ ...prev, isOpen: false }));
  }, []);

  const addToast = useCallback((type: Toast['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, type, title, message }]);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = {
    success: (title: string, message: string) => addToast('success', title, message),
    error: (title: string, message: string) => addToast('error', title, message),
    info: (title: string, message: string) => addToast('info', title, message),
  };

  return (
    <PopupContext.Provider value={{ showLoader, hideLoader, toast }}>
      {children}
      <GlobalLoader isOpen={loaderConfig.isOpen} message={loaderConfig.message} />
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </PopupContext.Provider>
  );
};

export const usePopup = () => {
  const context = useContext(PopupContext);
  if (context === undefined) {
    throw new Error('usePopup must be used within a PopupProvider');
  }
  return context;
};
