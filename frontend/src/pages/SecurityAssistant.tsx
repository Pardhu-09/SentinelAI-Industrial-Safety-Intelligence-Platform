import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { CyberCard } from '../components/ui/CyberCard';
import { 
  Bot, User, Send, Paperclip, Mic, Square, Volume2, VolumeX, 
  Trash2, Plus, AlertTriangle, ShieldCheck, CheckCircle, ExternalLink, 
  FileText, X, RefreshCw, Play, Loader2, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
}

interface AssessmentData {
  reply: string;
  scamDetected: boolean;
  scamType: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  confidence: number;
  redFlags: string[];
  explanation: string;
  recommendedActions: string[];
}

export const SecurityAssistant: React.FC = () => {
  const { token, user } = useAuthStore();
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'ai',
      content: JSON.stringify({
        reply: 'Greetings. I am your Sentinel AI security coordinator. Describe a call, warning SMS, or link you received to audit its threat markers.',
        scamDetected: false,
        scamType: 'None',
        riskLevel: 'LOW',
        confidence: 100,
        redFlags: [],
        explanation: 'Sentinel AI Security coordinator is ready to audit your input text, message, URL, or attached document.',
        recommendedActions: []
      }),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputMsg, setInputMsg] = useState('');
  const [typing, setTyping] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  
  // File upload state
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Speech Recognition (Speech to Text) state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Speech Synthesis (Text to Speech) state
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(window.speechSynthesis);

  // Refs
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load chat history list on mount
  useEffect(() => {
    if (token) {
      fetchChatHistory();
    }
  }, [token]);

  // Auto-scroll chat history
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const fetchChatHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/assistant/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) {
      console.error('Error fetching chat history list:', err);
    }
  };

  // Quick Action Buttons auto-populate templates
  const quickActions = [
    {
      label: 'Check Scam Message',
      prompt: "Verify this WhatsApp message: 'Congratulations! You won a lottery of 25 Lakhs from Tata. To claim, deposit Rs 5000 processing fee immediately at this bank link: http://tata-lottery-claim.xyz'"
    },
    {
      label: 'Analyze Phone Call',
      prompt: "I received a call from someone claiming to be a CBI officer. He said my Aadhaar card was found in a suspicious package from Mumbai. He threatened to arrest me unless I came on a Skype video call immediately."
    },
    {
      label: 'Check Suspicious Link',
      prompt: "Please audit this suspicious link I received via SMS: http://sbi-verification-secure-portal.com"
    },
    {
      label: 'Digital Arrest Help',
      prompt: "What should I do if a caller claiming to be a government officer threatens me with digital arrest or video custody?"
    },
    {
      label: 'Bank Fraud Help',
      prompt: "Someone called claiming my bank card is blocked. They asked for my debit card number and the OTP I received to reactivate it."
    }
  ];

  // Send input message and optional file
  const handleSend = async (e?: React.FormEvent, directMessage?: string) => {
    if (e) e.preventDefault();
    const finalMsg = directMessage || inputMsg;
    if (!finalMsg.trim() && !attachedFile) return;

    setErrorAlert(null);
    setTyping(true);

    const userMsgText = finalMsg || `Attached file: ${attachedFile?.name}`;
    const userMessage: ChatMessage = {
      role: 'user',
      content: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMsg('');
    const currentFile = attachedFile;
    setAttachedFile(null);

    try {
      const formData = new FormData();
      formData.append('message', finalMsg);
      if (chatId) formData.append('chatId', chatId);
      if (currentFile) formData.append('file', currentFile);

      const res = await axios.post('http://localhost:5000/api/ai/security-assistant', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      setChatId(res.data.chatId);
      
      // AI reply is structured assessment details
      const aiReplyData: AssessmentData = {
        reply: res.data.reply,
        scamDetected: res.data.scamDetected,
        scamType: res.data.scamType,
        riskLevel: res.data.riskLevel,
        confidence: res.data.confidence,
        redFlags: res.data.redFlags,
        explanation: res.data.explanation,
        recommendedActions: res.data.recommendedActions
      };

      setMessages((prev) => [...prev, {
        role: 'ai',
        content: JSON.stringify(aiReplyData),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      setTyping(false);
      fetchChatHistory();
    } catch (err: any) {
      console.error(err);
      setTyping(false);
      setErrorAlert(err.response?.data?.message || err.message || 'Failed to analyze security request.');
    }
  };

  // Start new conversation session
  const startNewChat = () => {
    setChatId(null);
    setAttachedFile(null);
    setMessages([
      {
        role: 'ai',
        content: JSON.stringify({
          reply: 'New session initialized. Describe a call, warning SMS, or link you received to audit its threat markers.',
          scamDetected: false,
          scamType: 'None',
          riskLevel: 'LOW',
          confidence: 100,
          redFlags: [],
          explanation: 'Sentinel AI Security coordinator is ready to audit your input text, message, URL, or attached document.',
          recommendedActions: []
        }),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Load chat session from history
  const handleLoadChat = async (id: string) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/assistant/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChatId(res.data._id);
      setMessages(res.data.messages);
    } catch (err) {
      console.error('Error loading chat session details:', err);
    }
  };

  // Delete chat session from logs
  const handleDeleteChat = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation history?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/assistant/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchChatHistory();
      if (chatId === id) {
        startNewChat();
      }
    } catch (err) {
      console.error('Error deleting chat session:', err);
    }
  };

  // Speech Recognition (Speech to Text)
  const toggleSpeechRecognition = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      setErrorAlert('Browser Speech Recognition API not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onerror = (e: any) => {
        console.error('STT error:', e);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (e: any) => {
        const text = e.results[0][0].transcript;
        setInputMsg((prev) => (prev ? prev + ' ' + text : text));
      };

      recognitionRef.current = recognition;
      recognition.start();
    }
  };

  // Text to Speech readback
  const handleSpeak = (text: string, msgIndex: number) => {
    if (!synthRef.current) return;

    if (speakingId === msgIndex) {
      synthRef.current.cancel();
      setSpeakingId(null);
    } else {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(msgIndex);
      synthRef.current.speak(utterance);
    }
  };

  // Stop synthesis on unmount
  useEffect(() => {
    return () => {
      synthRef.current?.cancel();
    };
  }, []);

  const handleFileAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file);
    }
  };

  // Helper check for structured AI JSON replies
  const parseAIContent = (content: string): AssessmentData | null => {
    try {
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === 'object' && parsed.hasOwnProperty('reply')) {
        return parsed as AssessmentData;
      }
      return null;
    } catch {
      return null;
    }
  };

  const getRiskColor = (level: string) => {
    switch (level?.toUpperCase()) {
      case 'CRITICAL': return 'text-cyber-danger border-cyber-danger/30 bg-cyber-danger/10';
      case 'HIGH': return 'text-cyber-warning border-cyber-warning/30 bg-cyber-warning/10';
      case 'MEDIUM': return 'text-cyber-purple border-cyber-purple/30 bg-cyber-purple/10';
      default: return 'text-cyber-success border-cyber-success/30 bg-cyber-success/10';
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level?.toUpperCase()) {
      case 'CRITICAL': return 'bg-cyber-danger/20 border-cyber-danger text-cyber-danger';
      case 'HIGH': return 'bg-cyber-warning/20 border-cyber-warning text-cyber-warning';
      case 'MEDIUM': return 'bg-cyber-purple/20 border-cyber-purple text-cyber-purple';
      default: return 'bg-cyber-success/20 border-cyber-success text-cyber-success';
    }
  };

  return (
    <div className="space-y-6 font-sans h-[calc(100vh-140px)] flex flex-col relative pb-4">
      {/* Header */}
      <div className="flex-shrink-0 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
            <Bot className="w-8 h-8 text-cyber-cyan" /> SENTINEL AI Security Coordinator
          </h1>
          <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">Get immediate digital extortion protection steps and verify caller credentials.</p>
        </div>
      </div>

      {errorAlert && (
        <div className="p-3 bg-cyber-danger/10 border border-cyber-danger/45 rounded text-xs text-cyber-danger flex items-center justify-between flex-shrink-0">
          <span>{errorAlert}</span>
          <button onClick={() => setErrorAlert(null)} className="hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Panel Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        
        {/* Left Side: Orb + Chat History */}
        <div className="lg:col-span-1 hidden lg:flex flex-col gap-6 h-full min-h-0">
          <CyberCard title="AI Security Node" badge="Orb" className="flex flex-col items-center text-center p-4 py-6 flex-shrink-0">
            {/* Dynamic Interactive AI Orb Centerpiece */}
            <div className="relative w-40 h-40 flex items-center justify-center my-2">
              {/* Outer pulsing shadow glow based on voice/thinking states */}
              <div className={`absolute inset-0 rounded-full transition-all duration-300 ${
                isListening 
                  ? 'bg-cyber-danger/25 scale-110 animate-pulse' 
                  : typing 
                  ? 'bg-cyber-purple/25 scale-105 animate-pulse' 
                  : 'bg-cyber-cyan/15 scale-100'
              }`} />

              <div 
                className={`absolute rounded-full border border-cyber-border/40 transition-all duration-700 ${
                  isListening ? 'animate-[spin_2s_linear_infinite] border-cyber-danger/40 w-32 h-32' : typing ? 'animate-[spin_4s_linear_infinite] border-cyber-purple/40 w-30 h-30' : 'animate-[spin_10s_linear_infinite] border-cyber-cyan/3 w-28 h-28'
                }`}
                style={{
                  background: isListening 
                    ? 'linear-gradient(45deg, rgba(239,68,68,0.2) 0%, rgba(245,158,11,0.2) 100%)' 
                    : typing
                    ? 'linear-gradient(45deg, rgba(139,92,246,0.2) 0%, rgba(236,72,153,0.2) 100%)'
                    : 'linear-gradient(45deg, rgba(30,41,59,0.3) 0%, rgba(0,229,255,0.25) 100%)',
                  boxShadow: isListening 
                    ? '0 0 25px rgba(239,68,68,0.25)' 
                    : typing 
                    ? '0 0 25px rgba(139,92,246,0.25)' 
                    : '0 0 20px rgba(0,229,255,0.1)'
                }}
              />
              <Bot className={`w-10 h-10 relative z-10 ${isListening ? 'text-cyber-danger animate-bounce' : typing ? 'text-cyber-purple animate-pulse' : 'text-cyber-cyan'}`} />
            </div>
            
            <p className="text-[10px] text-slate-500 font-mono mt-3 leading-relaxed">
              {isListening ? 'LISTENING TO VOICE...' : typing ? 'AI FORENSICS ACTIVE...' : 'COORDINATOR ONLINE'}
            </p>
          </CyberCard>

          {/* Previous Chats Section */}
          <CyberCard title="Investigation History" badge="Logs" className="flex-1 flex flex-col min-h-0">
            <div className="flex-shrink-0 mb-3.5">
              <button 
                onClick={startNewChat}
                className="w-full py-1.5 bg-slate-950 border border-cyber-border hover:border-cyber-cyan hover:bg-cyber-cyan/5 text-[10px] uppercase font-bold tracking-widest text-slate-300 hover:text-white rounded transition-all flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Start New Chat
              </button>
            </div>
            
            {/* Scrollable list of chat sessions */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 font-sans text-xs">
              {history.length > 0 ? (
                history.map((chat) => (
                  <div 
                    key={chat._id}
                    onClick={() => handleLoadChat(chat._id)}
                    className={`p-2.5 rounded border cursor-pointer hover:bg-slate-900/40 transition-colors flex justify-between items-center gap-2 group ${
                      chatId === chat._id ? 'bg-cyber-cyan/10 border-cyber-cyan text-cyber-cyan' : 'bg-slate-950/40 border-cyber-border/40 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />
                      <span className="truncate text-[10.5px] font-bold block">{chat.label}</span>
                    </div>
                    <button 
                      onClick={(e) => handleDeleteChat(chat._id, e)}
                      className="p-1 hover:text-cyber-danger opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                      title="Delete chat session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-[10px] text-slate-600 text-center font-mono py-8">No previous chats stored.</p>
              )}
            </div>
          </CyberCard>
        </div>

        {/* Right Side: Chat Area */}
        <div className="lg:col-span-3 glass-panel border border-cyber-border/40 rounded-lg flex flex-col h-full overflow-hidden relative bg-slate-950/20">
          
          {/* Chat Messages Logs */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
            {messages.map((msg, idx) => {
              const isAi = msg.role === 'ai';
              const assessment = isAi ? parseAIContent(msg.content) : null;
              const textContent = assessment ? assessment.reply : msg.content;

              return (
                <div key={idx} className={`flex gap-3.5 max-w-2xl ${isAi ? '' : 'ml-auto flex-row-reverse'}`}>
                  {/* Avatar Icon */}
                  <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center flex-shrink-0 border ${
                    isAi ? 'bg-cyber-purple/20 border-cyber-purple/55 text-cyber-purple' : 'bg-cyber-cyan/20 border-cyber-cyan/55 text-cyber-cyan'
                  }`}>
                    {isAi ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                  </div>

                  {/* Message body */}
                  <div className="space-y-2 max-w-[85%]">
                    <div className={`p-4 rounded-lg text-xs leading-relaxed font-sans border shadow-md relative group ${
                      isAi 
                        ? 'bg-slate-900/80 text-slate-200 border-cyber-border/30' 
                        : 'bg-cyber-cyan/10 text-slate-100 border-cyber-cyan/35'
                    }`}>
                      {/* Pasted text highlighting dangerous keywords */}
                      <p className="whitespace-pre-wrap">{textContent}</p>
                      
                      <span className="text-[8px] text-slate-500 font-mono block text-right mt-2">{msg.timestamp}</span>

                      {/* Text to Speech button on AI message */}
                      {isAi && (
                        <button 
                          onClick={() => handleSpeak(textContent, idx)}
                          className="absolute bottom-2 left-2 p-1 rounded hover:bg-slate-800 text-slate-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                          title="Listen to Safety Advice"
                        >
                          {speakingId === idx ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>

                    {/* AI Structured Forensic Assessment Cards */}
                    {assessment && isAi && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }} 
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-3 p-4 bg-slate-900/60 border border-cyber-border/30 rounded-lg shadow-xl"
                      >
                        {/* Headers */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyber-border/20 pb-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-[8.5px] font-bold px-2 py-0.5 border rounded uppercase tracking-wider ${getRiskBadge(assessment.riskLevel)}`}>
                              {assessment.riskLevel} RISK
                            </span>
                            <span className="text-[10px] font-bold text-slate-200 uppercase">
                              {assessment.scamDetected ? assessment.scamType : 'Unverified Incident'}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-mono text-slate-500 block uppercase">Confidence</span>
                            <span className="text-[11px] font-mono font-bold text-cyber-cyan">{assessment.confidence}%</span>
                          </div>
                        </div>

                        {/* Explanation */}
                        <div>
                          <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-widest block">AI Forensics Audit</span>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{assessment.explanation}</p>
                        </div>

                        {/* Red Flags detected */}
                        {assessment.redFlags && assessment.redFlags.length > 0 && (
                          <div>
                            <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-widest block">Detected Indicators</span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {assessment.redFlags.map((flag, fIdx) => (
                                <span 
                                  key={fIdx} 
                                  className="text-[9px] px-2 py-0.5 bg-cyber-danger/10 border border-cyber-danger/20 text-cyber-danger rounded flex items-center gap-1 font-sans"
                                >
                                  <AlertTriangle className="w-3 h-3 flex-shrink-0" /> {flag}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Recommended Actions */}
                        {assessment.recommendedActions && assessment.recommendedActions.length > 0 && (
                          <div className="border-t border-cyber-border/10 pt-2">
                            <span className="text-[8.5px] font-mono text-cyber-success uppercase tracking-widest block">Mitigation Steps</span>
                            <ul className="space-y-1 mt-1.5 text-[10.5px] text-slate-400">
                              {assessment.recommendedActions.map((action, aIdx) => (
                                <li key={aIdx} className="flex items-start gap-1.5 leading-relaxed">
                                  <CheckCircle className="w-3.5 h-3.5 text-cyber-success flex-shrink-0 mt-0.5" />
                                  <span>{action}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* AI is thinking dots */}
            {typing && (
              <div className="flex gap-3.5 max-w-xl">
                <div className="w-8.5 h-8.5 rounded-full flex items-center justify-center bg-cyber-purple/20 border border-cyber-purple/55 text-cyber-purple flex-shrink-0">
                  <Bot className="w-4.5 h-4.5" />
                </div>
                <div className="p-4 rounded-lg bg-slate-900/60 border border-cyber-border/30 text-xs text-slate-500 font-mono flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyber-purple" />
                  <span>SENTINEL AI is analyzing threats...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick templates prompt injection */}
          <div className="px-6 py-2 bg-slate-950/40 border-t border-cyber-border/20 flex flex-wrap gap-2 flex-shrink-0">
            {quickActions.map((action, idx) => (
              <button 
                key={idx}
                onClick={() => handleSend(undefined, action.prompt)}
                disabled={typing}
                className="text-[10px] text-slate-400 border border-cyber-border hover:border-cyber-cyan/50 hover:bg-cyber-cyan/5 hover:text-slate-100 px-2 py-1 rounded transition-all font-sans"
              >
                {action.label}
              </button>
            ))}
          </div>

          {/* File Upload indicator details */}
          {attachedFile && (
            <div className="px-6 py-2 bg-slate-950/80 border-t border-cyber-border/20 flex items-center justify-between text-[10px] text-slate-400 font-mono flex-shrink-0">
              <span className="flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-cyber-cyan" />
                Selected file: <strong className="text-slate-200">{attachedFile.name}</strong> ({((attachedFile.size) / 1024).toFixed(1)} KB)
              </span>
              <button onClick={() => setAttachedFile(null)} className="text-slate-500 hover:text-cyber-danger">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Hidden File Input tag */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange}
            accept=".txt,.pdf,.png,.jpg,.jpeg,.webp"
            className="hidden" 
          />

          {/* Input control box */}
          <form onSubmit={(e) => handleSend(e)} className="p-4 bg-slate-950 border-t border-cyber-border/40 flex items-center gap-3 flex-shrink-0">
            <button 
              type="button" 
              onClick={handleFileAttachClick}
              disabled={typing}
              className="p-2 rounded hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors"
              title="Attach File (TXT, PDF, Image)"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            
            <input
              type="text"
              placeholder={isListening ? "Listening... Speak now..." : "Ask Sentinel AI assistant..."}
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              disabled={typing}
              className="flex-1 bg-slate-900 border border-cyber-border rounded px-3.5 py-2 text-xs focus:outline-none focus:border-cyber-cyan text-slate-200 transition-colors placeholder-slate-500"
            />

            {/* Microphone Speak button */}
            <button 
              type="button" 
              onClick={toggleSpeechRecognition}
              disabled={typing}
              className={`p-2 rounded hover:bg-slate-900 transition-colors ${isListening ? 'text-cyber-danger bg-cyber-danger/10 border border-cyber-danger/30' : 'text-slate-400 hover:text-slate-200'}`}
              title="Voice Input (STT)"
            >
              {isListening ? <Square className="w-4 h-4 text-cyber-danger animate-pulse" /> : <Mic className="w-4 h-4" />}
            </button>

            <button 
              type="submit"
              disabled={typing || (!inputMsg.trim() && !attachedFile)}
              className="p-2.5 rounded bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 disabled:opacity-50 text-cyber-bg active:scale-95 transition-all shadow-[0_0_10px_rgba(0,229,255,0.2)]"
            >
              <Send className="w-4 h-4 fill-cyber-bg" />
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default SecurityAssistant;
