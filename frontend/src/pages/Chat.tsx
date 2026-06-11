import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, User, Hexagon, Loader2, Globe, BookOpen } from 'lucide-react';
// Removed useChat import
import { useAuth } from '@clerk/clerk-react';
import AlertModal from '../components/ui/AlertModal';

const TRANSLATIONS = {
  auto: {
    title: "AI Assistant",
    subtitle: "Ask questions in any language",
    placeholder: "Ask a question in any language or use the mic...",
    analyzing: "Analyzing documents...",
    sourceChunks: "Source Document Excerpts",
    disclaimer: "LoanSarthi AI can make mistakes. Verify critical financial information.",
    initialMessage: "Hello! I am LoanSarthi AI. You can speak to me in English, Hindi, Gujarati, or any other language!"
  },
  en: {
    title: "AI Assistant",
    subtitle: "Ask questions about your loan documents",
    placeholder: "Ask 'What is my late payment fee?' or use the microphone...",
    analyzing: "Analyzing documents...",
    sourceChunks: "Source Document Excerpts",
    disclaimer: "LoanSarthi AI can make mistakes. Verify critical financial information.",
    initialMessage: "Hello! I am LoanSarthi AI. How can I help you understand your loan documents today?"
  },
  hi: {
    title: "एआई सहायक",
    subtitle: "अपने ऋण दस्तावेजों के बारे में प्रश्न पूछें",
    placeholder: "'मेरा विलंब शुल्क क्या है?' पूछें या माइक्रोफ़ोन का उपयोग करें...",
    analyzing: "दस्तावेज़ों का विश्लेषण किया जा रहा है...",
    sourceChunks: "स्रोत दस्तावेज़ अंश",
    disclaimer: "लोनसारथी एआई गलतियां कर सकता है। महत्वपूर्ण वित्तीय जानकारी की पुष्टि करें।",
    initialMessage: "नमस्ते! मैं लोनसारथी एआई हूं। आज मैं आपके ऋण दस्तावेजों को समझने में आपकी कैसे मदद कर सकता हूं?"
  },
  gu: {
    title: "એઆઈ સહાયક",
    subtitle: "તમારા લોન દસ્તાવેજો વિશે પ્રશ્નો પૂછો",
    placeholder: "'મારી લેટ ફી શું છે?' પૂછો અથવા માઇક્રોફોનનો ઉપયોગ કરો...",
    analyzing: "દસ્તાવેજોનું વિશ્લેષણ કરી રહ્યા છીએ...",
    sourceChunks: "સ્ત્રોત દસ્તાવેજ અંશો",
    disclaimer: "લોનસારથી એઆઈ ભૂલો કરી શકે છે। મહત્વપૂર્ણ નાણાકીય માહિતીની ચકાસણી કરો.",
    initialMessage: "નમસ્તે! હું લોનસારથી એઆઈ છું। આજે તમારા લોન દસ્તાવેજો સમજવામાં હું તમને કેવી રીતે મદદ કરી શકું?"
  }
};

const Chat = () => {
  const { getToken } = useAuth();
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState<'auto' | 'en' | 'hi' | 'gu'>('auto');
  const [sourceChunksMap, setSourceChunksMap] = useState<Record<string, string[]>>({});
  
  const [documents, setDocuments] = useState<{_id: string, name: string}[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success' | 'error' | 'info'}>({
    isOpen: false, title: '', message: '', type: 'info'
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Fallback explicitly to avoid Vite import.meta.env interpolation bugs
  const API_URL = (import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.length > 0 && import.meta.env.VITE_API_URL !== "undefined") 
    ? import.meta.env.VITE_API_URL 
    : 'http://localhost:5000';

  const [messages, setMessages] = useState<any[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I am LoanSarthi AI. How can I help you understand your loan documents today?',
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [localInput, setLocalInput] = useState('');

  const handleSpeechResult = (transcript: string) => {
    setLocalInput(transcript);
    setIsListening(false);
  };

  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'gu' ? 'gu-IN' : 'en-IN';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!localInput.trim() || isLoading) return;
    
    const userMessage = { id: Date.now().toString(), role: 'user', content: localInput };
    setMessages(prev => [...prev, userMessage]);
    setLocalInput('');
    setIsLoading(true);

    try {
      const token = await getToken().catch(() => null);
      
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          sessionId,
          language
        })
      });

      const newSessionId = response.headers.get('x-chat-session-id');
      if (newSessionId && !sessionId) setSessionId(newSessionId);

      const chunksHeader = response.headers.get('x-source-chunks');
      if (chunksHeader) {
        try {
          const chunks = JSON.parse(decodeURIComponent(chunksHeader));
          // @ts-ignore
          setSourceChunksMap(prev => ({ ...prev, [Date.now().toString()]: chunks }));
        } catch (e) {
          console.error("Failed to parse chunks", e);
        }
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      const assistantMessageId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: assistantMessageId, role: 'assistant', content: '' }]);

      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep the last incomplete line in buffer
          
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            
            // Check for raw Vercel Data Stream format `0:"..."` just in case
            if (trimmed.startsWith('0:')) {
               try {
                 const textPart = JSON.parse(trimmed.substring(2));
                 setMessages(prev => {
                   const newMessages = [...prev];
                   const lastIndex = newMessages.length - 1;
                   if (newMessages[lastIndex].id === assistantMessageId) {
                     newMessages[lastIndex].content += textPart;
                   }
                   return newMessages;
                 });
               } catch (e) {} 
               continue;
            }

            // Check for Server-Sent Events format `data: {...}`
            if (trimmed.startsWith('data: ')) {
               const dataStr = trimmed.substring(6).trim();
               if (dataStr === '[DONE]') continue;
               
               try {
                 const parsed = JSON.parse(dataStr);
                 if (parsed.type === 'text-delta' && parsed.delta) {
                   setMessages(prev => {
                     const newMessages = [...prev];
                     const lastIndex = newMessages.length - 1;
                     if (newMessages[lastIndex].id === assistantMessageId) {
                       newMessages[lastIndex].content += parsed.delta;
                     }
                     return newMessages;
                   });
                 }
               } catch (e) {} 
               continue;
            }
          }
        }
      }
    } catch (err) {
      console.error("Error submitting message:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Speech Recognition (STT) setup
  // @ts-ignore
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'gu' ? 'gu-IN' : 'en-IN';
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleSpeechResult(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  }

  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      setAlertConfig({ isOpen: true, title: 'Not Supported', message: 'Speech recognition is not supported in your browser.', type: 'error' });
      return;
    }
    
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Update initial message language
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].id === '1') {
        const langKey = language as keyof typeof TRANSLATIONS;
        return [{ ...prev[0], content: TRANSLATIONS[langKey].initialMessage }];
      }
      return prev;
    });
  }, [language]);

  const t = TRANSLATIONS[language as keyof typeof TRANSLATIONS];

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] bg-background relative font-sans">
      
      {/* Header */}
      <div className="p-4 md:p-6 flex items-center justify-between border-b border-border bg-card shrink-0 z-10 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
            <Hexagon className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{t.title}</h1>
            <p className="text-sm text-muted-foreground">{t.subtitle}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="hidden md:flex items-center space-x-2 bg-secondary p-1.5 rounded-lg border border-border">
            <Globe className="w-4 h-4 text-muted-foreground ml-1" />
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'auto' | 'en' | 'hi' | 'gu')}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer outline-none text-foreground pr-2"
            >
              <option value="auto">Auto-detect</option>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="gu">Gujarati</option>
            </select>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth pb-32">
        {messages.map((message: any, index: number) => {
          // @ts-ignore
          const latestChunks = sourceChunksMap[Date.now().toString()] || [];
          return (
            <div 
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div className={`flex space-x-3 max-w-[85%] md:max-w-[75%] ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                
                {/* Avatar */}
                <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center shadow-sm border ${
                  message.role === 'user' 
                    ? 'bg-primary text-primary-foreground border-primary' 
                    : 'bg-card text-primary border-border'
                }`}>
                  {message.role === 'user' ? <User className="w-5 h-5" /> : <Hexagon className="w-5 h-5" />}
                </div>

                {/* Bubble */}
                <div className="flex flex-col space-y-2">
                  <div className={`p-5 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed ${
                    message.role === 'user' 
                      ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                      : 'bg-card border border-border text-foreground rounded-tl-sm'
                  }`}>
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  </div>

                  {/* Actions & Source Chunks */}
                  {message.role === 'assistant' && (
                    <div className="flex flex-col space-y-3 mt-1 ml-1">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => speakText(message.content)}
                          className="p-1.5 bg-secondary text-muted-foreground hover:text-foreground rounded-md transition-colors border border-border shadow-sm"
                          title="Read aloud"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">LoanSarthi AI</span>
                      </div>
                      
                      {latestChunks.length > 0 && index === messages.length - 1 && (
                        <div className="mt-3 bg-secondary/50 rounded-xl p-4 border border-border/50">
                          <div className="flex items-center space-x-2 mb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            <BookOpen className="w-4 h-4 text-amber-500" />
                            <span>{t.sourceChunks}</span>
                          </div>
                          {latestChunks.map((chunk: string, idx: number) => (
                            <p key={idx} className="text-xs text-amber-500/80 leading-relaxed italic border-l-2 border-amber-500/50 pl-2">
                              "{chunk}"
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>
            </div>
          );
        })}

        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <div className="flex justify-start animate-in fade-in">
            <div className="flex space-x-3 max-w-[80%]">
              <div className="w-10 h-10 shrink-0 rounded-full bg-primary border border-primary shadow-sm flex items-center justify-center">
                <Hexagon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="p-4 rounded-2xl rounded-tl-sm bg-card border border-border shadow-sm flex items-center space-x-2">
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
                <span className="text-muted-foreground text-sm font-medium">{t.analyzing}</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 bg-card border-t border-border shrink-0 z-10">
        <form 
          ref={formRef}
          onSubmit={handleCustomSubmit} 
          className="relative flex items-end space-x-3 bg-secondary p-2 rounded-3xl border border-border focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-300">
          
          <textarea
            name="prompt"
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                formRef.current?.requestSubmit();
              }
            }}
            placeholder={t.placeholder}
            className="flex-1 max-h-32 min-h-[44px] bg-transparent text-foreground placeholder-muted-foreground p-3 outline-none resize-none overflow-y-auto"
            rows={1}
          />
          
          <div className="flex items-center space-x-2 px-2 pb-1 shrink-0">
            <button 
              type="button"
              onClick={toggleListening}
              className={`p-3 rounded-full transition-all duration-300 ${
                isListening 
                  ? 'bg-rose-500/10 text-rose-500 shadow-sm animate-pulse' 
                  : 'bg-background border border-border text-muted-foreground hover:text-primary hover:bg-secondary shadow-sm'
              }`}
              title="Speak"
            >
              {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
            <button 
              type="submit"
              disabled={!localInput.trim() || isLoading}
              className={`p-3 rounded-full transition-all duration-300 ${
                localInput.trim() && !isLoading
                  ? 'bg-primary text-primary-foreground shadow-sm hover:scale-105 hover:bg-primary/90'
                  : 'bg-secondary text-muted-foreground cursor-not-allowed'
              }`}
            >
              <Send className="w-5 h-5 ml-0.5" />
            </button>
          </div>
        </form>
        <div className="text-center mt-3">
           <p className="text-[12px] text-muted-foreground font-medium">{t.disclaimer}</p>
        </div>
      </div>
      
      <AlertModal 
        isOpen={alertConfig.isOpen}
        onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </div>
  );
};

export default Chat;
