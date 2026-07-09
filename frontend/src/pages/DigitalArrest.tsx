import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { CyberCard } from '../components/ui/CyberCard';
import { 
  ShieldCheck, AlertOctagon, Network, UserX, UserCheck, HelpCircle,
  Upload, Play, Volume2, Trash2, ShieldCheck as ShieldCheckIcon, 
  FileSpreadsheet, Mic, Square, RotateCcw, VolumeX, Pause, FileText,
  Download, Calendar, Clock, Eye, X, User, Shield, Landmark, Globe, 
  MapPin, Info, Activity, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

// Default mock nodes if history is empty or initial page state
const initialGraphNodes = [
  { id: 'victim', label: 'Victim Client (You)', type: 'person', status: 'safe', x: 450, y: 225 },
  { id: 'caller', label: 'CBI Impersonator (Vijay Kumar)', type: 'person', status: 'danger', x: 250, y: 150 },
  { id: 'auth', label: 'Fake CBI Headquarters', type: 'authority', status: 'danger', x: 250, y: 300 },
  { id: 'phone', label: 'Gateway: +91 98765 43210', type: 'digital', status: 'danger', x: 100, y: 225 },
  { id: 'bank', label: 'Mule: SBI 1004820938', type: 'financial', status: 'danger', x: 650, y: 150 },
  { id: 'loc', label: 'Trace: Delhi NCR Region', type: 'location', status: 'unknown', x: 650, y: 300 },
  { id: 'net', label: 'Scam Network (Bucharest)', type: 'digital', status: 'danger', x: 800, y: 225 }
];

const initialGraphEdges = [
  { source: 'caller', target: 'victim', relationship: 'Threat Coercion' },
  { source: 'caller', target: 'auth', relationship: 'Claims Affiliation' },
  { source: 'caller', target: 'phone', relationship: 'Routes Call' },
  { source: 'victim', target: 'bank', relationship: 'Demanded Transfer' },
  { source: 'caller', target: 'loc', relationship: 'Origin Trace' },
  { source: 'caller', target: 'net', relationship: 'Managed by' }
];

export const DigitalArrest: React.FC = () => {
  const { token, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'text' | 'audio'>('text');
  
  // Text input state
  const [scamInput, setScamInput] = useState('');
  
  // Audio State
  const [isRecording, setIsRecording] = useState(false);
  const [recordStatus, setRecordStatus] = useState('Idle');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);

  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [fileMetadata, setFileMetadata] = useState<{
    name: string;
    size: string;
    format: string;
    duration: string;
  } | null>(null);

  // Analysis / Result State
  const [analyzing, setAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [evaluation, setEvaluation] = useState<any | null>(null);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [activeDossier, setActiveDossier] = useState<any | null>(null);

  // Graph state
  const [nodes, setNodes] = useState<any[]>(initialGraphNodes);
  const [edges, setEdges] = useState<any[]>(initialGraphEdges);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState<any | null>(null);
  const [hoveredNode, setHoveredNode] = useState<any | null>(null);

  // Refs
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  // Fetch History on Mount
  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [token]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/digital-arrest/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) {
      console.error('Error fetching history:', err);
    }
  };

  // Recording Timer Effect
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, [isRecording]);

  // Audio Playback Events
  const handleTimeUpdate = () => {
    if (audioPlayerRef.current) {
      setCurrentTime(audioPlayerRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioPlayerRef.current) {
      setDuration(audioPlayerRef.current.duration);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Start Mic Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        
        const file = new File([blob], `sentinel-call-${new Date().toISOString().split('T')[0]}.wav`, { type: 'audio/wav' });
        setAudioFile(file);
        setFileMetadata({
          name: file.name,
          size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          format: 'WAV',
          duration: formatTime(recordingSeconds)
        });
        
        stream.getTracks().forEach(track => track.stop());
      };

      recorderRef.current = recorder;
      setMediaRecorder(recorder);
      setAudioChunks([]);
      setRecordingSeconds(0);
      setIsRecording(true);
      setRecordStatus('LISTENING...');
      setEvaluation(null);
      setErrorAlert(null);

      recorder.start();
      setupRecordingVisualizer(stream);
    } catch (err: any) {
      console.error('Microphone access error:', err);
      setErrorAlert('Microphone access denied. Please grant microphone permission to record.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setIsRecording(false);
      setRecordStatus('Stopped');
    }
  };

  // Reset Component State
  const handleReset = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    setIsRecording(false);
    setRecordStatus('Idle');
    setRecordingSeconds(0);
    setAudioBlob(null);
    setAudioUrl(null);
    setAudioFile(null);
    setFileMetadata(null);
    setEvaluation(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setAnalyzing(false);
    setProgress(0);
    setErrorAlert(null);
    setScamInput('');
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setNodes(initialGraphNodes);
    setEdges(initialGraphEdges);
  };

  // Handle Local File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExts = ['.mp3', '.wav', '.m4a'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!allowedExts.includes(fileExt)) {
      setErrorAlert('Unsupported file format. Please upload MP3, WAV, or M4A.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorAlert('File exceeds 15MB size limit.');
      return;
    }

    setErrorAlert(null);
    setAudioFile(file);
    setEvaluation(null);

    const url = URL.createObjectURL(file);
    setAudioUrl(url);

    const tempAudio = new Audio(url);
    tempAudio.onloadedmetadata = () => {
      setFileMetadata({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        format: fileExt.substring(1).toUpperCase(),
        duration: formatTime(tempAudio.duration)
      });
    };
  };

  // Play / Pause Audio Player
  const togglePlay = () => {
    if (!audioPlayerRef.current) return;
    if (isPlaying) {
      audioPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      audioPlayerRef.current.play().catch(err => {
        console.error('Audio playback error:', err);
        setErrorAlert('Failed to play audio track.');
      });
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.volume = val;
      audioPlayerRef.current.muted = val === 0;
    }
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    if (!audioPlayerRef.current) return;
    const muted = !isMuted;
    audioPlayerRef.current.muted = muted;
    setIsMuted(muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.currentTime = time;
    }
  };

  // Trigger Scanner / Evaluation
  const handleEvaluate = async () => {
    if (activeTab === 'text' && !scamInput.trim()) {
      setErrorAlert('Please paste suspicious transcript or message text.');
      return;
    }
    if (activeTab === 'audio' && !audioFile) {
      setErrorAlert('Please record a call or upload a suspicious audio file.');
      return;
    }

    setAnalyzing(true);
    setEvaluation(null);
    setProgress(0);
    setErrorAlert(null);
    setScanStep('Analyzing conversation...');

    // Progress bar and scan steps
    const stepInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(stepInterval);
          return 95;
        }
        const next = prev + 5;
        if (next === 25) setScanStep('Checking authority claims...');
        else if (next === 50) setScanStep('Detecting manipulation tactics...');
        else if (next === 75) setScanStep('Building dynamic threat graph...');
        return next;
      });
    }, 150);

    try {
      let res;
      if (activeTab === 'audio') {
        const formData = new FormData();
        formData.append('audio', audioFile!);
        res = await axios.post('http://localhost:5000/api/digital-arrest/analyze', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        });
      } else {
        res = await axios.post('http://localhost:5000/api/digital-arrest/analyze', { text: scamInput }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      clearInterval(stepInterval);
      setProgress(100);
      setScanStep('Analysis Complete.');

      setTimeout(() => {
        const caseRecord = res.data;
        setEvaluation(caseRecord);
        setNodes(caseRecord.graphNodes);
        setEdges(caseRecord.graphEdges);
        setAnalyzing(false);
        fetchHistory();
      }, 500);

    } catch (err: any) {
      clearInterval(stepInterval);
      setAnalyzing(false);
      console.error(err);
      setErrorAlert(err.response?.data?.message || err.message || 'Error occurred during digital arrest analysis.');
    }
  };

  // View historical Case
  const handleViewCase = (caseItem: any) => {
    setEvaluation(caseItem);
    setNodes(caseItem.graphNodes);
    setEdges(caseItem.graphEdges);
    if (caseItem.inputData.endsWith('.wav') || caseItem.inputData.endsWith('.mp3')) {
      setActiveTab('audio');
      // Look up and format files
      setAudioUrl(`http://localhost:5000/uploads/${caseItem.inputData}`);
      setFileMetadata({
        name: caseItem.inputData,
        size: 'N/A',
        format: caseItem.inputData.split('.').pop()?.toUpperCase() || 'AUDIO',
        duration: formatTime(caseItem.timelineEvents?.length * 5 || 10)
      });
    } else {
      setActiveTab('text');
      setScamInput(caseItem.transcript);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete Case from History
  const handleDeleteCase = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this case file from history?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/digital-arrest/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchHistory();
      if (evaluation && evaluation._id === id) {
        handleReset();
      }
    } catch (err) {
      console.error('Error deleting case:', err);
      setErrorAlert('Failed to delete case log.');
    }
  };

  // Format MM:SS
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '00:00';
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Graph Zoom / Pan / Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as SVGElement).tagName === 'svg' || (e.target as SVGElement).id === 'grid-background') {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    } else if (draggedNodeId) {
      const rect = e.currentTarget.getBoundingClientRect();
      // Mouse coordinates scaled by zoom and pan
      const mouseX = (e.clientX - rect.left - pan.x) / zoom;
      const mouseY = (e.clientY - rect.top - pan.y) / zoom;

      setNodes((prev) =>
        prev.map((node) =>
          node.id === draggedNodeId
            ? { ...node, x: mouseX, y: mouseY }
            : node
        )
      );
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggedNodeId(null);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = 1.05;
    let nextZoom = zoom;
    if (e.deltaY < 0) {
      nextZoom = Math.min(2.5, zoom * zoomFactor);
    } else {
      nextZoom = Math.max(0.5, zoom / zoomFactor);
    }
    setZoom(nextZoom);
  };

  const handleNodeDragStart = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setDraggedNodeId(nodeId);
  };

  const renderNodeIcon = (type: string, colorClass: string) => {
    switch (type) {
      case 'person': return <User className={colorClass} />;
      case 'authority': return <Shield className={colorClass} />;
      case 'financial': return <Landmark className={colorClass} />;
      case 'digital': return <Globe className={colorClass} />;
      case 'location': return <MapPin className={colorClass} />;
      default: return <Info className={colorClass} />;
    }
  };

  // Recording Spectrogram animation
  const setupRecordingVisualizer = (stream: MediaStream) => {
    if (!visualizerCanvasRef.current) return;
    const canvas = visualizerCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        if (!visualizerCanvasRef.current || !recorderRef.current || recorderRef.current.state !== 'recording') {
          audioCtx.close().catch(console.error);
          return;
        }
        requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        const width = canvas.width;
        const height = canvas.height;
        ctx.clearRect(0, 0, width, height);

        const barWidth = (width / bufferLength) * 1.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = (dataArray[i] / 255) * height * 0.8;
          ctx.fillStyle = `rgba(0, 229, 255, ${0.4 + (dataArray[i]/255) * 0.6})`;
          ctx.fillRect(x, height - barHeight, barWidth - 2, barHeight);
          x += barWidth;
        }
      };

      draw();
    } catch (err) {
      console.error('Visualizer error:', err);
    }
  };

  // Playback / Idle canvas animation
  useEffect(() => {
    if (!isPlaying && !isRecording && !analyzing && visualizerCanvasRef.current) {
      const canvas = visualizerCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      let animationId: number;
      const draw = () => {
        animationId = requestAnimationFrame(draw);
        const width = canvas.width;
        const height = canvas.height;
        ctx.clearRect(0, 0, width, height);
        
        const numBars = 30;
        const barWidth = width / numBars;
        
        for (let i = 0; i < numBars; i++) {
          const time = Date.now() * 0.001;
          const factor = Math.sin(i * 0.15 + time) * 0.12;
          const barHeight = Math.max(3, (0.15 + Math.abs(factor)) * height * 0.35);
          ctx.fillStyle = 'rgba(71, 85, 105, 0.4)';
          ctx.fillRect(i * barWidth, height / 2 - barHeight / 2, barWidth - 3, barHeight);
        }
      };
      
      draw();
      return () => cancelAnimationFrame(animationId);
    }
  }, [isPlaying, isRecording, analyzing, audioUrl]);

  // Playing visualizer
  useEffect(() => {
    if (isPlaying && visualizerCanvasRef.current) {
      const canvas = visualizerCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      let animationId: number;
      const draw = () => {
        animationId = requestAnimationFrame(draw);
        const width = canvas.width;
        const height = canvas.height;
        ctx.clearRect(0, 0, width, height);
        
        const numBars = 30;
        const barWidth = width / numBars;
        
        for (let i = 0; i < numBars; i++) {
          const time = Date.now() * 0.004;
          const factor = Math.sin(i * 0.25 + time) * Math.cos(i * 0.08 + time * 0.4);
          const barHeight = Math.max(4, (0.2 + Math.abs(factor) * 0.8) * height * 0.7);
          ctx.fillStyle = `rgba(0, 229, 255, ${0.5 + Math.abs(factor) * 0.5})`;
          ctx.fillRect(i * barWidth, height - barHeight, barWidth - 3, barHeight);
        }
      };
      
      draw();
      return () => cancelAnimationFrame(animationId);
    }
  }, [isPlaying]);

  // Dynamic scam highlights
  const highlightDangerousWords = (text: string) => {
    if (!text) return '';
    const dangerousWords = [
      'cbi', 'arrest', 'send money', 'otp', 'verification', 'police', 
      'customs', 'ed', 'jail', 'transfer', 'refundable', 'freeze', 
      'lakh', 'rupees', 'mdma', 'passport', 'lock', 'block', 'security deposit',
      'digital arrest', 'digital custody', 'skype', 'webcam'
    ];
    
    const regex = new RegExp(`\\b(${dangerousWords.join('|')})\\b`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => {
      if (dangerousWords.includes(part.toLowerCase())) {
        return (
          <span key={index} className="text-cyber-danger font-bold bg-cyber-danger/10 px-1.5 border border-cyber-danger/30 rounded inline-block animate-pulse">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  // Colors mapping for Risk Levels
  const getRiskColor = (level: string) => {
    switch (level?.toUpperCase()) {
      case 'CRITICAL': return 'text-cyber-danger border-cyber-danger/30 bg-cyber-danger/10';
      case 'HIGH': return 'text-cyber-warning border-cyber-warning/30 bg-cyber-warning/10';
      case 'MEDIUM': return 'text-cyber-purple border-cyber-purple/30 bg-cyber-purple/10';
      default: return 'text-cyber-success border-cyber-success/30 bg-cyber-success/10';
    }
  };

  const getRiskBadgeColor = (level: string) => {
    switch (level?.toUpperCase()) {
      case 'CRITICAL': return 'bg-cyber-danger/25 text-cyber-danger border-cyber-danger';
      case 'HIGH': return 'bg-cyber-warning/25 text-cyber-warning border-cyber-warning';
      case 'MEDIUM': return 'bg-cyber-purple/25 text-cyber-purple border-cyber-purple';
      default: return 'bg-cyber-success/25 text-cyber-success border-cyber-success';
    }
  };

  // Evaluation tactic mappings
  const getTacticalRating = (tactics: string[], keyWords: string[]) => {
    const count = tactics.filter(t => keyWords.some(kw => t.toLowerCase().includes(kw))).length;
    if (count >= 3 || evaluation?.riskScore >= 75) return { rating: 'CRITICAL', color: 'text-cyber-danger' };
    if (count >= 1 || evaluation?.riskScore >= 45) return { rating: 'HIGH', color: 'text-cyber-warning' };
    return { rating: 'LOW', color: 'text-cyber-success' };
  };

  return (
    <div className="space-y-6 font-sans relative pb-12">
      {/* Dossier Report Modal Print Injection */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes threatPulse {
          to {
            stroke-dashoffset: -20;
          }
        }
        @media print {
          body * {
            visibility: hidden;
          }
          #print-dossier, #print-dossier * {
            visibility: visible;
          }
          #print-dossier {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            border: none !important;
            padding: 2rem !important;
          }
          #print-dossier .no-print {
            display: none !important;
          }
          #print-dossier h1, #print-dossier h2, #print-dossier h3, #print-dossier h4 {
            color: #000000 !important;
          }
          #print-dossier span, #print-dossier p, #print-dossier li {
            color: #111111 !important;
          }
        }
      `}} />

      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
          <Network className="w-8 h-8 text-cyber-cyan" /> Digital Arrest Investigator
        </h1>
        <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">Audit caller identities and dynamically map extortion syndicates threatening digital arrest custody.</p>
      </div>

      {errorAlert && (
        <div className="p-4 bg-cyber-danger/10 border border-cyber-danger/40 rounded text-xs text-cyber-danger flex items-center justify-between">
          <span>{errorAlert}</span>
          <button onClick={() => setErrorAlert(null)} className="hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column Controls */}
        <div className="lg:col-span-1 space-y-6">
          <CyberCard title="Evaluate Threat Call" badge="Input">
            <div className="space-y-4">
              {/* Tab Selector */}
              <div className="flex bg-slate-950 p-1 border border-cyber-border rounded text-xs">
                <button 
                  onClick={() => { setActiveTab('text'); handleReset(); }}
                  className={`flex-1 py-1.5 rounded font-bold uppercase tracking-widest transition-all ${activeTab === 'text' ? 'bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/20' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Text Analysis
                </button>
                <button 
                  onClick={() => { setActiveTab('audio'); handleReset(); }}
                  className={`flex-1 py-1.5 rounded font-bold uppercase tracking-widest transition-all ${activeTab === 'audio' ? 'bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/20' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Audio Analysis
                </button>
              </div>

              {/* Text Input Tab */}
              {activeTab === 'text' && (
                <div className="space-y-4">
                  <textarea
                    placeholder="Paste call transcript, WhatsApp warning, SMS warning, or describe the call details..."
                    value={scamInput}
                    onChange={(e) => setScamInput(e.target.value)}
                    className="w-full h-36 bg-slate-950/80 border border-cyber-border rounded-md p-3 text-xs focus:outline-none focus:border-cyber-cyan text-slate-200 leading-relaxed font-sans"
                  />
                  <button 
                    onClick={handleEvaluate}
                    disabled={analyzing}
                    className="w-full py-2 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 active:scale-95 text-xs font-bold uppercase tracking-widest text-cyber-bg rounded transition-all shadow-[0_0_15px_rgba(0,229,255,0.2)] flex items-center justify-center gap-1.5"
                  >
                    <Activity className="w-3.5 h-3.5" /> Evaluate Threat Call
                  </button>
                </div>
              )}

              {/* Audio Input Tab */}
              {activeTab === 'audio' && (
                <div className="space-y-4">
                  {!audioUrl && !isRecording && (
                    <div className="relative border-2 border-dashed border-cyber-border/40 hover:border-cyber-cyan/50 rounded-lg p-6 bg-slate-950/40 text-center flex flex-col items-center justify-center cursor-pointer transition-colors group">
                      <input 
                        type="file" 
                        accept=".mp3,.wav,.m4a"
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <Upload className="w-8 h-8 text-slate-500 group-hover:text-cyber-cyan transition-colors mb-2" />
                      <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">Select call recording</p>
                      <p className="text-[10px] text-slate-500 mt-1">MP3, WAV, or M4A (Max 15MB)</p>
                      <span className="text-[9px] text-slate-600 my-2">-- OR --</span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); startRecording(); }}
                        className="px-4 py-1.5 bg-slate-900 border border-cyber-border rounded text-[10px] uppercase font-bold text-slate-400 hover:text-white"
                      >
                        Record suspicious call
                      </button>
                    </div>
                  )}

                  {isRecording && (
                    <div className="border border-cyber-cyan/30 rounded-lg p-5 bg-slate-950/40 text-center flex flex-col items-center relative overflow-hidden">
                      <div className="absolute top-2 right-2 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyber-danger animate-ping" />
                        <span className="text-[9px] font-mono text-cyber-danger uppercase tracking-widest">{recordStatus}</span>
                      </div>
                      <Mic className="w-8 h-8 text-cyber-cyan mb-2 animate-pulse" />
                      <p className="text-sm font-bold font-mono text-slate-200">{formatTime(recordingSeconds)}</p>
                      <div className="flex gap-2 w-full mt-4">
                        <button 
                          onClick={stopRecording}
                          className="flex-1 py-1.5 bg-cyber-danger/10 border border-cyber-danger text-cyber-danger text-[10px] font-bold uppercase tracking-widest rounded hover:bg-cyber-danger/20 transition-colors"
                        >
                          Stop
                        </button>
                        <button 
                          onClick={handleReset}
                          className="px-3 py-1.5 bg-slate-900 border border-cyber-border text-slate-400 text-[10px] font-bold rounded hover:border-slate-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {audioUrl && !isRecording && (
                    <div className="space-y-4 bg-slate-950/40 p-4 border border-cyber-border/40 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-slate-300 truncate max-w-[170px]">{fileMetadata?.name}</p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                            <span>{fileMetadata?.size}</span>
                            <span>•</span>
                            <span>{fileMetadata?.duration}</span>
                          </div>
                        </div>
                        <button onClick={handleReset} className="text-slate-500 hover:text-cyber-danger transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Visualizer audio tag and custom player */}
                      <audio 
                        ref={audioPlayerRef} 
                        src={audioUrl || undefined} 
                        onTimeUpdate={handleTimeUpdate} 
                        onLoadedMetadata={handleLoadedMetadata}
                        onEnded={handleAudioEnded}
                        className="hidden"
                      />

                      <div className="bg-slate-900/60 p-3 rounded border border-cyber-border/40 space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <button 
                            onClick={togglePlay}
                            className="w-8 h-8 rounded bg-cyber-cyan/10 border border-cyber-cyan/30 hover:bg-cyber-cyan/20 flex items-center justify-center text-cyber-cyan transition-colors"
                          >
                            {isPlaying ? <Pause className="w-4 h-4 fill-cyber-cyan" /> : <Play className="w-4 h-4 fill-cyber-cyan" />}
                          </button>
                          
                          <div className="flex-1 flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
                            <span>{formatTime(currentTime)}</span>
                            <input 
                              type="range"
                              min={0}
                              max={duration || 100}
                              value={currentTime}
                              onChange={handleSeek}
                              className="flex-1 accent-cyber-cyan h-1 bg-slate-950 rounded cursor-pointer"
                            />
                            <span>{formatTime(duration)}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 border-t border-cyber-border/20 pt-2 text-[9px] text-slate-400 font-mono">
                          <button onClick={toggleMute} className="text-slate-400 hover:text-white">
                            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          </button>
                          <input 
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={isMuted ? 0 : volume}
                            onChange={handleVolumeChange}
                            className="w-16 accent-cyber-cyan h-0.5 bg-slate-950 rounded cursor-pointer"
                          />
                        </div>
                      </div>

                      <button
                        onClick={handleEvaluate}
                        disabled={analyzing}
                        className="w-full py-2 bg-gradient-to-r from-cyber-cyan to-cyber-purple hover:brightness-110 active:scale-95 text-xs font-bold uppercase tracking-widest text-cyber-bg rounded transition-all shadow-[0_0_15px_rgba(0,229,255,0.2)] flex items-center justify-center gap-1.5"
                      >
                        <Activity className="w-3.5 h-3.5" /> {analyzing ? 'Scanning...' : 'Evaluate Threat Call'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CyberCard>

          {/* Directory card */}
          <CyberCard title="Authority Directory" badge="Database">
            <div className="space-y-3.5 text-xs leading-relaxed">
              <div className="flex items-center gap-2 text-cyber-success">
                <ShieldCheck className="w-4.5 h-4.5" />
                <span className="font-bold uppercase tracking-wider text-[10px]">Government Verification Protocol</span>
              </div>
              <p className="text-slate-400 font-sans text-[11px] leading-relaxed">
                Indian government ministries, RBI, customs offices, CBI, and police departments never request security deposits, issue warrants, or place citizens under "digital arrest" via Skype or video channels.
              </p>
              <div className="p-2.5 bg-cyber-danger/10 border border-cyber-danger/30 rounded text-[10px] text-cyber-danger font-semibold uppercase tracking-wider animate-pulse flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                Do not share Aadhaar or Webcam.
              </div>
            </div>
          </CyberCard>
        </div>

        {/* Right Column Layout */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tactical Connection Graph */}
          <CyberCard title="Tactical Connection Graph" badge="Knowledge Graph">
            <div 
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onWheel={handleWheel}
              className="w-full relative aspect-[16/9] border border-cyber-border/40 rounded overflow-hidden bg-slate-950 mt-2 select-none"
            >
              {/* Graph Toolbar Controls */}
              <div className="absolute bottom-3 left-3 z-20 flex gap-2">
                <button 
                  onClick={() => setZoom(prev => Math.min(2.5, prev + 0.1))} 
                  className="px-2.5 py-1 bg-slate-900 border border-cyber-border hover:border-cyber-cyan text-slate-300 hover:text-white rounded text-[10px] font-mono font-bold"
                  title="Zoom In"
                >
                  +
                </button>
                <button 
                  onClick={() => setZoom(prev => Math.max(0.5, prev - 0.1))} 
                  className="px-2.5 py-1 bg-slate-900 border border-cyber-border hover:border-cyber-cyan text-slate-300 hover:text-white rounded text-[10px] font-mono font-bold"
                  title="Zoom Out"
                >
                  -
                </button>
                <button 
                  onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} 
                  className="px-2.5 py-1 bg-slate-900 border border-cyber-border hover:border-cyber-cyan text-slate-300 hover:text-white rounded text-[10px] font-mono"
                  title="Recenter Camera"
                >
                  Reset
                </button>
              </div>

              {/* Instructions badge */}
              <div className="absolute top-3 left-3 z-20 text-[8px] text-slate-500 bg-slate-900/60 px-2 py-0.5 border border-cyber-border rounded font-mono">
                DRAG NODES • SCROLL WHEEL TO ZOOM • DRAG BACKGROUND TO PAN
              </div>

              {/* SVG Canvas */}
              <svg 
                id="grid-background"
                viewBox="0 0 900 450" 
                className="w-full h-full"
                style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
              >
                {/* Visual Grid Lines */}
                <defs>
                  <pattern id="grid-pattern" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(30, 41, 59, 0.25)" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid-pattern)" id="grid-background" />

                {/* Animated Connections (Edges) */}
                <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
                  {edges.map((edge, idx) => {
                    const srcNode = nodes.find(n => n.id === edge.source);
                    const tgtNode = nodes.find(n => n.id === edge.target);
                    if (!srcNode || !tgtNode) return null;
                    
                    const x1 = srcNode.x ?? 100;
                    const y1 = srcNode.y ?? 100;
                    const x2 = tgtNode.x ?? 100;
                    const y2 = tgtNode.y ?? 100;

                    return (
                      <g key={idx}>
                        <line 
                          x1={x1} 
                          y1={y1} 
                          x2={x2} 
                          y2={y2} 
                          stroke="rgba(30, 41, 59, 0.7)" 
                          strokeWidth="2.5" 
                        />
                        <line 
                          x1={x1} 
                          y1={y1} 
                          x2={x2} 
                          y2={y2} 
                          className="stroke-cyber-cyan/50" 
                          strokeWidth="1.5" 
                          strokeDasharray="5,5"
                          style={{
                            animation: 'threatPulse 2s linear infinite'
                          }}
                        />
                        <text 
                          x={(x1 + x2) / 2} 
                          y={(y1 + y2) / 2 - 4}
                          fill="#00e5ff"
                          fontSize="7"
                          fontFamily="monospace"
                          fontWeight="bold"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          {edge.relationship}
                        </text>
                      </g>
                    );
                  })}

                  {/* Render Graph Nodes */}
                  {nodes.map((node) => {
                    const isDanger = node.status === 'danger';
                    const isSafe = node.status === 'safe';
                    const isUnknown = node.status === 'unknown';

                    let circleColor = '#475569';
                    let glowColor = 'rgba(71, 85, 105, 0.2)';
                    if (isDanger) {
                      circleColor = '#FF1744';
                      glowColor = 'rgba(255, 23, 68, 0.4)';
                    } else if (isSafe) {
                      circleColor = '#00FF88';
                      glowColor = 'rgba(0, 255, 136, 0.4)';
                    } else if (isUnknown) {
                      circleColor = '#F59E0B';
                      glowColor = 'rgba(245, 158, 11, 0.4)';
                    }

                    return (
                      <g 
                        key={node.id} 
                        transform={`translate(${node.x ?? 100}, ${node.y ?? 100})`}
                        onMouseDown={(e) => handleNodeDragStart(e, node.id)}
                        onClick={() => setSelectedNode(node)}
                        onMouseEnter={() => setHoveredNode(node)}
                        onMouseLeave={() => setHoveredNode(null)}
                        className="cursor-pointer group select-none"
                      >
                        {/* Outer glow ring */}
                        <circle 
                          r="18" 
                          fill="#020617" 
                          stroke={circleColor} 
                          strokeWidth="2"
                          style={{
                            filter: hoveredNode?.id === node.id ? `drop-shadow(0 0 6px ${glowColor})` : 'none',
                            transition: 'filter 0.2s'
                          }}
                        />

                        {/* Node icon */}
                        <g transform="translate(-8, -8) scale(0.65)" className="pointer-events-none">
                          {renderNodeIcon(node.type, isDanger ? 'text-cyber-danger' : isSafe ? 'text-cyber-success' : isUnknown ? 'text-cyber-warning' : 'text-slate-400')}
                        </g>

                        {/* Label text */}
                        <text 
                          y="32" 
                          fill="#e2e8f0" 
                          fontSize="8.5" 
                          fontFamily="sans-serif"
                          fontWeight="bold"
                          textAnchor="middle"
                          className="pointer-events-none drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.9)]"
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Active Audio Wave Visualizer during recording/playback */}
              {(isRecording || isPlaying) && (
                <div className="absolute top-3 right-3 w-40 z-20 pointer-events-none bg-slate-950/80 p-1.5 border border-cyber-border rounded">
                  <canvas ref={visualizerCanvasRef} className="w-full h-8" />
                </div>
              )}

              {/* Float detail panel */}
              {selectedNode && (
                <div className="absolute top-3 right-3 bg-slate-950/95 border border-cyber-cyan/30 rounded p-3 w-64 text-xs shadow-2xl backdrop-blur-md z-30">
                  <div className="flex justify-between items-center border-b border-cyber-border pb-1 mb-2">
                    <span className="font-bold text-cyber-cyan uppercase tracking-wider text-[10px]">{selectedNode.label}</span>
                    <button onClick={() => setSelectedNode(null)} className="text-slate-500 hover:text-slate-300 font-bold">×</button>
                  </div>
                  <div className="space-y-1.5 font-mono text-[9px] text-slate-400">
                    <div>TYPE: <span className="text-slate-200 uppercase">{selectedNode.type}</span></div>
                    <div>STATUS: <span className={selectedNode.status === 'danger' ? 'text-cyber-danger font-bold' : selectedNode.status === 'safe' ? 'text-cyber-success font-bold' : 'text-cyber-warning'}>{selectedNode.status?.toUpperCase()}</span></div>
                    {selectedNode.id === 'victim' && <div>DETAIL: Primary target client undergoing extortive confinement pressure.</div>}
                    {selectedNode.id === 'caller' && <div>DETAIL: Fake police/CBI officer spoofing authority badges via VoIP services.</div>}
                    {selectedNode.id === 'scam-network' && <div>DETAIL: Associated with high-frequency digital arrest extortion syndicates.</div>}
                    {selectedNode.id.startsWith('entity-') && <div>DETAIL: Dynamically extracted identity trace mapped from analysis text transcript.</div>}
                  </div>
                </div>
              )}
            </div>
          </CyberCard>

          {/* Active AI progress scanner loading */}
          {analyzing && (
            <CyberCard title="AI Investigation Scan Active..." badge="Scanner" glow>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">{scanStep}</span>
                    <span className="text-cyber-cyan">{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden border border-cyber-border/40">
                    <div className="h-full bg-cyber-cyan transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>
            </CyberCard>
          )}

          {/* Evaluation Results */}
          {evaluation && !analyzing && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Risk score gauge card */}
                <div className={`md:col-span-1 border rounded-lg p-5 flex flex-col items-center justify-center text-center ${getRiskColor(evaluation.riskLevel)}`}>
                  <AlertOctagon className="w-10 h-10 animate-pulse mb-3" />
                  <h3 className="text-xs font-mono uppercase tracking-widest">Threat Index</h3>
                  <p className="text-3xl font-extrabold font-heading text-glow-cyan mt-1">{evaluation.riskScore}%</p>
                  <span className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 mt-2.5 rounded bg-cyber-danger/20 border border-cyber-danger text-cyber-danger">
                    {evaluation.riskLevel} THREAT
                  </span>
                </div>

                {/* AI Analysis Cards Details */}
                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                  
                  <div className="bg-slate-900/60 border border-cyber-border/40 p-3.5 rounded flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Authority Verification</span>
                      <p className="text-xs font-bold text-slate-200 mt-1 uppercase">
                        {evaluation.fakeAuthority !== 'None' ? 'FAILED' : 'PASSED'}
                      </p>
                    </div>
                    <span className={`text-[9px] font-bold ${evaluation.fakeAuthority !== 'None' ? 'text-cyber-danger' : 'text-cyber-success'}`}>
                      {evaluation.fakeAuthority !== 'None' ? `Fake ${evaluation.fakeAuthority}` : 'No Impersonations'}
                    </span>
                  </div>

                  <div className="bg-slate-900/60 border border-cyber-border/40 p-3.5 rounded flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Psychological Pressure</span>
                      <p className="text-xs font-bold text-slate-200 mt-1 uppercase">
                        {getTacticalRating(evaluation.detectedPatterns, ['threat', 'arrest', 'custody', 'pressure', 'jail']).rating}
                      </p>
                    </div>
                    <span className="text-[9px] text-slate-400">
                      Flags: {evaluation.detectedPatterns?.slice(0, 2).join(', ')}
                    </span>
                  </div>

                  <div className="bg-slate-900/60 border border-cyber-border/40 p-3.5 rounded flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Financial Risk</span>
                      <p className="text-xs font-bold text-slate-200 mt-1 uppercase">
                        {getTacticalRating(evaluation.detectedPatterns, ['money', 'transfer', 'refundable', 'deposit', 'rupees']).rating}
                      </p>
                    </div>
                    <span className="text-[9px] text-slate-400">Extortion Demands Flagged</span>
                  </div>

                  <div className="bg-slate-900/60 border border-cyber-border/40 p-3.5 rounded flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Victim Confinement Risk</span>
                      <p className="text-xs font-bold text-slate-200 mt-1 uppercase">
                        {evaluation.riskScore >= 75 ? 'HIGH' : 'LOW'}
                      </p>
                    </div>
                    <span className="text-[9px] text-slate-400">Confinement Tactics Monitored</span>
                  </div>

                </div>

              </div>

              {/* Transcript highlights */}
              <CyberCard title="AI Evaluation Transcript Detail" badge="TextForensics">
                <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                  <div className="bg-slate-950 p-4 border border-cyber-border rounded font-sans leading-relaxed text-slate-300">
                    {highlightDangerousWords(evaluation.transcript)}
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono">
                    * Red indicators identify threat keywords, isolation pressures, and fake CBI/customs claims.
                  </p>
                </div>
              </CyberCard>

              {/* Timeline display */}
              <CyberCard title="Extorted Investigation Timeline" badge="Events">
                <div className="space-y-4 relative pl-4 border-l border-cyber-border/60">
                  {evaluation.timelineEvents?.map((event: any, i: number) => {
                    const isDanger = event.tag === 'danger';
                    const isWarning = event.tag === 'warning';
                    let dotColor = 'bg-cyber-success border-cyber-success/30';
                    if (isDanger) dotColor = 'bg-cyber-danger border-cyber-danger/30';
                    else if (isWarning) dotColor = 'bg-cyber-warning border-cyber-warning/30';

                    return (
                      <div key={i} className="relative space-y-1">
                        <span className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-4 ${dotColor}`} />
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] font-mono text-slate-500 font-bold">{event.time}</span>
                          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">{event.title}</h4>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed font-sans">{event.description}</p>
                      </div>
                    );
                  })}
                </div>
              </CyberCard>

              {/* Action guidelines */}
              <CyberCard title="AI Defense Guidelines & Recommendations" badge="Protocols">
                <div className="space-y-3.5 text-xs text-slate-300">
                  <p className="leading-relaxed">{evaluation.aiSummary}</p>
                  <div className="p-3 bg-cyber-success/5 border border-cyber-success/30 rounded text-cyber-success leading-relaxed">
                    <strong>Mitigation Action:</strong> {evaluation.recommendedAction}
                  </div>
                  <div className="flex gap-4 border-t border-cyber-border/40 pt-4">
                    <button 
                      onClick={() => setActiveDossier(evaluation)}
                      className="px-4 py-2 bg-gradient-to-r from-cyber-cyan to-cyber-purple text-cyber-bg hover:brightness-110 text-xs font-bold rounded uppercase tracking-wider transition-all flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" /> Generate Investigation Report
                    </button>
                  </div>
                </div>
              </CyberCard>

            </motion.div>
          )}

        </div>
      </div>

      {/* History table */}
      <div className="mt-8">
        <CyberCard title="Previous Investigation Logs" badge="Case History">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="border-b border-cyber-border text-slate-500 uppercase tracking-widest text-[9px]">
                  <th className="py-3 px-4">Case ID</th>
                  <th className="py-3 px-4">Date Logged</th>
                  <th className="py-3 px-4">Impersonated Authority</th>
                  <th className="py-3 px-4 text-center">Threat Score</th>
                  <th className="py-3 px-4 text-center">Threat Level</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyber-border/40">
                {history.length > 0 ? (
                  history.map((c) => (
                    <tr 
                      key={c._id}
                      onClick={() => handleViewCase(c)}
                      className="hover:bg-slate-900/40 transition-colors cursor-pointer text-slate-300"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-cyber-cyan text-[10px]">
                        {c.caseId}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[10px]">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-200">
                        {c.fakeAuthority || 'Custom Scan'}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold">
                        <span className={c.riskScore >= 75 ? 'text-cyber-danger' : c.riskScore >= 50 ? 'text-cyber-warning' : 'text-cyber-success'}>
                          {c.riskScore}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2 py-0.5 border text-[9px] rounded font-bold uppercase tracking-wider ${getRiskBadgeColor(c.riskLevel)}`}>
                          {c.riskLevel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2.5">
                          <button 
                            onClick={() => handleViewCase(c)}
                            className="p-1 text-slate-400 hover:text-cyber-cyan transition-colors"
                            title="Load analysis details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setActiveDossier(c)}
                            className="p-1 text-slate-400 hover:text-cyber-success transition-colors"
                            title="Export Investigation Dossier"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={(e) => handleDeleteCase(c._id, e)}
                            className="p-1 text-slate-500 hover:text-cyber-danger transition-colors"
                            title="Delete Case File"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-mono text-[10px]">
                      No digital arrest cases stored in database logs.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CyberCard>
      </div>

      {/* Printable Report Dossier Preview Modal Overlay */}
      <AnimatePresence>
        {activeDossier && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              id="print-dossier" 
              className="bg-slate-950 border border-cyber-border rounded-lg max-w-3xl w-full p-6 space-y-6 shadow-2xl font-sans text-xs"
            >
              {/* Dossier Header */}
              <div className="flex justify-between items-start border-b border-cyber-border pb-4">
                <div>
                  <h2 className="text-base font-bold text-cyber-cyan uppercase tracking-widest font-heading">SENTINEL AI - DIGITAL ARREST FORENSIC DOSSIER</h2>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">DOSSIER FILE ID: REP-ARREST-{activeDossier.caseId || 'NEW'}</p>
                </div>
                <button 
                  onClick={() => setActiveDossier(null)}
                  className="no-print p-1 bg-slate-900 border border-cyber-border hover:border-cyber-danger/50 text-slate-400 hover:text-cyber-danger rounded transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Meta information */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-900/40 p-4 border border-cyber-border/40 rounded">
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">INVESTIGATOR</span>
                  <span className="text-slate-200 font-bold">{user?.name || 'Security Analyst'}</span>
                  <span className="text-[9px] font-mono text-slate-500 block">{user?.email || 'analyst@sentinel.ai'}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">DATE INTERCEPTED</span>
                  <span className="text-slate-200 font-mono font-bold">
                    {activeDossier.createdAt ? new Date(activeDossier.createdAt).toLocaleString() : new Date().toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">INPUT TYPE</span>
                  <span className="text-slate-200 font-bold uppercase block">{activeDossier.inputData?.endsWith('.wav') || activeDossier.inputData?.endsWith('.mp3') ? 'AUDIO FILE' : 'TRANSCRIPT TEXT'}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">EXTRACTED ENTITIES</span>
                  <span className="text-slate-200 font-bold font-mono">{activeDossier.entities?.length || 0} Traced</span>
                </div>
              </div>

              {/* Cyber Risk Status Card */}
              <div className={`p-4 border rounded flex items-center justify-between ${getRiskColor(activeDossier.riskLevel)}`}>
                <div className="space-y-1">
                  <h3 className="font-heading font-extrabold text-sm uppercase tracking-widest">{activeDossier.riskLevel} THREAT CLASSIFICATION</h3>
                  <p className="text-[10px] text-slate-300">Verified Impersonation Class: <strong>{activeDossier.fakeAuthority || 'Government Impersonation'}</strong></p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold font-heading">{activeDossier.riskScore}%</span>
                  <span className="block text-[8px] font-mono text-slate-400 tracking-wider">THREAT PROBABILITY</span>
                </div>
              </div>

              {/* AI Transcript */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">SUSPICIOUS CONVERSATION TRANSCRIPT</h4>
                <div className="bg-slate-900/60 p-4 border border-cyber-border/40 rounded leading-relaxed text-slate-300 font-sans max-h-40 overflow-y-auto">
                  {highlightDangerousWords(activeDossier.transcript)}
                </div>
              </div>

              {/* Timeline milestones */}
              <div className="space-y-2 border-t border-cyber-border/20 pt-4">
                <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">TIMELINE OF PRESSURE KEY EVENTS</h4>
                <div className="space-y-3 relative pl-4 border-l border-cyber-border/40">
                  {activeDossier.timelineEvents?.map((event: any, i: number) => (
                    <div key={i} className="relative text-[10px]">
                      <span className="absolute -left-[20px] top-1 w-2 h-2 rounded-full bg-slate-500" />
                      <div className="flex gap-2 font-bold text-slate-200">
                        <span>{event.time}</span>
                        <span>-</span>
                        <span>{event.title}</span>
                      </div>
                      <p className="text-slate-400">{event.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Extracted Entities List */}
              <div className="space-y-2 border-t border-cyber-border/20 pt-4">
                <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">TRACED GRAPH ENTITIES</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {activeDossier.entities?.map((ent: any, i: number) => (
                    <div key={i} className="p-2 bg-slate-900/60 border border-cyber-border/40 rounded">
                      <span className="text-[8px] font-mono text-slate-500 uppercase">{ent.type}</span>
                      <p className="text-[10px] font-bold text-slate-200 mt-0.5 truncate">{ent.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action guidelines */}
              <div className="space-y-2 border-t border-cyber-border/20 pt-4">
                <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest text-cyber-success">MITIGATION & REPORTING GUIDELINES</h4>
                <p className="text-slate-300 leading-relaxed font-sans">{activeDossier.aiSummary}</p>
                <div className="p-3 bg-cyber-success/5 border border-cyber-success/30 rounded text-cyber-success text-[10px] leading-relaxed">
                  <strong>Emergency Directive:</strong> {activeDossier.recommendedAction}
                </div>
              </div>

              {/* Dossier footer / download button */}
              <div className="flex justify-between items-center border-t border-cyber-border/40 pt-4 mt-2">
                <span className="text-[8px] font-mono text-slate-500 tracking-widest uppercase">SENTINEL FORENSIC INVESTIGATION • SOC DOSSIER FILE</span>
                <div className="no-print flex gap-3">
                  <button 
                    onClick={() => setActiveDossier(null)}
                    className="px-4 py-2 bg-slate-900 border border-cyber-border text-slate-400 text-xs font-bold rounded uppercase tracking-wider hover:bg-slate-900/60 transition-colors"
                  >
                    Close Dossier
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-cyber-cyan text-slate-950 hover:brightness-110 text-xs font-bold rounded uppercase tracking-wider transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Download PDF Report
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DigitalArrest;
