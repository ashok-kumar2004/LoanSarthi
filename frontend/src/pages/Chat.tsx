import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, User, Hexagon, Loader2, Globe } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  isReading?: boolean;
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Hello! I am LoanSarthi AI. How can I help you understand your loan documents today?',
      isReading: false
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi' | 'gu'>('en');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Speech Recognition (STT) setup
  // @ts-ignore - webkitSpeechRecognition is not in standard types
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  useEffect(() => {
    if (recognition) {
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'en' ? 'en-IN' : language === 'hi' ? 'hi-IN' : 'gu-IN';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputValue((prev) => prev + (prev ? ' ' : '') + transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };
    }
  }, [recognition, language]);

  const toggleListening = () => {
    if (!recognition) {
      alert('Speech Recognition API is not supported in this browser.');
      return;
    }
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  // Text-to-Speech (TTS)
  const speakText = (text: string, id: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-Speech is not supported in this browser.');
      return;
    }
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'en' ? 'en-IN' : language === 'hi' ? 'hi-IN' : 'gu-IN';
    
    utterance.onstart = () => {
      setMessages(msgs => msgs.map(m => m.id === id ? { ...m, isReading: true } : { ...m, isReading: false }));
    };
    
    utterance.onend = () => {
      setMessages(msgs => msgs.map(m => m.id === id ? { ...m, isReading: false } : m));
    };
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newUserMsg: Message = { id: Date.now().toString(), sender: 'user', text: inputValue };
    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setIsLoading(true);

    // Simulate AI Response in selected language
    setTimeout(() => {
      let aiResponse = "Your late fee is typically 2% per month on the overdue EMI amount.";
      if (language === 'hi') {
        aiResponse = "आपकी विलंब शुल्क (late fee) आमतौर पर अतिदेय ईएमआई (overdue EMI) राशि पर प्रति माह 2% है।";
      } else if (language === 'gu') {
        aiResponse = "તમારી મોડી ફી (late fee) સામાન્ય રીતે બાકી EMI રકમ પર દર મહિને 2% છે.";
      }

      const newAiMsg: Message = { id: (Date.now() + 1).toString(), sender: 'ai', text: aiResponse, isReading: false };
      setMessages(prev => [...prev, newAiMsg]);
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="flex flex-col h-[85vh] max-w-5xl mx-auto glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative">
      {/* Header */}
      <div className="p-6 bg-slate-900/80 border-b border-white/5 flex items-center justify-between shrink-0 relative z-10 backdrop-blur-xl">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 blur-md opacity-50 rounded-xl" />
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center relative shadow-lg">
              <Hexagon className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">AI Assistant</h2>
            <p className="text-sm text-indigo-300/80">Ask questions about your loan documents</p>
          </div>
        </div>
        
        {/* Language Selector */}
        <div className="flex items-center space-x-2 bg-slate-800/50 p-2 rounded-xl border border-white/10">
          <Globe className="w-4 h-4 text-slate-400" />
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'gu')}
            className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer appearance-none px-2"
          >
            <option value="en" className="bg-slate-800">English</option>
            <option value="hi" className="bg-slate-800">हिंदी (Hindi)</option>
            <option value="gu" className="bg-slate-800">ગુજરાતી (Gujarati)</option>
          </select>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth z-10 bg-slate-900/40 relative">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`flex space-x-3 max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
              
              {/* Avatar */}
              <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center border ${
                msg.sender === 'user' ? 'bg-slate-800 border-slate-700' : 'bg-indigo-600 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]'
              }`}>
                {msg.sender === 'user' ? <User className="w-5 h-5 text-slate-300" /> : <Hexagon className="w-5 h-5 text-white" />}
              </div>

              {/* Message Bubble */}
              <div className={`group relative p-4 rounded-2xl text-sm md:text-base leading-relaxed ${
                msg.sender === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-sm shadow-md' 
                  : 'bg-slate-800/80 text-slate-200 rounded-tl-sm border border-white/5 shadow-md'
              }`}>
                {msg.text}

                {/* Read Aloud Button (only for AI) */}
                {msg.sender === 'ai' && (
                  <button 
                    onClick={() => speakText(msg.text, msg.id)}
                    className={`absolute -right-12 top-2 p-2 rounded-full transition-all duration-300 ${
                      msg.isReading ? 'text-indigo-400 bg-indigo-400/10 scale-110 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'text-slate-500 hover:text-indigo-400 hover:bg-slate-800 opacity-0 group-hover:opacity-100'
                    }`}
                    title="Read aloud"
                  >
                    <Volume2 className={`w-5 h-5 ${msg.isReading ? 'animate-pulse' : ''}`} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex space-x-3 max-w-[80%]">
              <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-600 border border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] flex items-center justify-center">
                <Hexagon className="w-5 h-5 text-white" />
              </div>
              <div className="p-4 rounded-2xl rounded-tl-sm bg-slate-800/80 border border-white/5 flex items-center space-x-2">
                <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                <span className="text-slate-400 text-sm">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-slate-900/80 border-t border-white/5 shrink-0 z-10 backdrop-blur-xl">
        <div className="relative flex items-end space-x-3 bg-slate-950/50 p-2 rounded-3xl border border-white/10 focus-within:border-indigo-500/50 focus-within:shadow-[0_0_20px_rgba(99,102,241,0.15)] transition-all duration-300">
          
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your question or use the microphone..."
            className="flex-1 max-h-32 min-h-[44px] bg-transparent text-white placeholder-slate-500 p-3 outline-none resize-none overflow-y-auto"
            rows={1}
          />
          
          <div className="flex items-center space-x-2 px-2 pb-1 shrink-0">
            <button 
              onClick={toggleListening}
              className={`p-3 rounded-full transition-all duration-300 ${
                isListening 
                  ? 'bg-rose-500/20 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse' 
                  : 'bg-slate-800 text-slate-400 hover:text-indigo-400 hover:bg-slate-700'
              }`}
              title="Speak"
            >
              {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
            <button 
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className={`p-3 rounded-full transition-all duration-300 ${
                inputValue.trim() && !isLoading
                  ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)] hover:scale-105 hover:bg-indigo-500'
                  : 'bg-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            >
              <Send className="w-5 h-5 ml-0.5" />
            </button>
          </div>
        </div>
        <div className="text-center mt-3">
           <p className="text-[11px] text-slate-500 font-medium">LoanSarthi AI can make mistakes. Verify critical financial information.</p>
        </div>
      </div>
    </div>
  );
};

export default Chat;
