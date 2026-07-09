import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { CyberCard } from '../components/ui/CyberCard';
import { 
  Upload, Play, Volume2, ShieldAlert, CheckCircle, 
  Trash2, ShieldCheck, FileSpreadsheet, Mic, Square,
  RotateCcw, VolumeX, Pause, RefreshCw, FileText, Download,
  Calendar, Clock, Eye, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export const CallScanner: React.FC = () => {
  const { token, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'record' | 'upload'>('record');
  
  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordStatus, setRecordStatus] = useState('Idle');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);
  
  // Audio Player State
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  
  // File Upload State
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [fileMetadata, setFileMetadata] = useState<{
    name: string;
    size: string;
    format: string;
    duration: string;
  } | null>(null);
  
  // Scan / Results State
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<any | null>(null);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [activeDossier, setActiveDossier] = useState<any | null>(null);

  // Refs
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  // Fetch History on mount
  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [token]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/scan/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Filter for audio scans only
      const audioScans = res.data.filter((scan: any) => scan.scanType === 'audio');
      setHistory(audioScans);
    } catch (err) {
      console.error('Error fetching scan history:', err);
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

  // Audio Playback Events Helper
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

  // Start Browser Audio Recording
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
        
        const file = new File([blob], `sentinel-recording-${new Date().toISOString().split('T')[0]}.wav`, { type: 'audio/wav' });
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
      setResult(null);
      setErrorAlert(null);

      recorder.start();
      setupRecordingVisualizer(stream);
    } catch (err: any) {
      console.error('Microphone access error:', err);
      setErrorAlert('Microphone access denied. Please grant microphone permission to record.');
    }
  };

  // Stop Browser Audio Recording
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
    setResult(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setAnalyzing(false);
    setProgress(0);
    setErrorAlert(null);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
  };

  // Handle Local File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    const allowedExts = ['.mp3', '.wav', '.m4a', '.webm'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!allowedExts.includes(fileExt)) {
      setErrorAlert('Unsupported file format. Please upload MP3, WAV, M4A, or WEBM.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorAlert('File exceeds 15MB size limit.');
      return;
    }

    setErrorAlert(null);
    setAudioFile(file);
    setResult(null);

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

  // Call Analyze Endpoint on Backend
  const handleAnalyze = async () => {
    if (!audioFile) return;
    setAnalyzing(true);
    setResult(null);
    setProgress(0);
    setErrorAlert(null);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + 5;
      });
    }, 150);

    try {
      const formData = new FormData();
      formData.append('audio', audioFile);

      const res = await axios.post(
        'http://localhost:5000/api/ai/analyze-call',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => {
        // Construct visualizer output result matching expected format
        const scan = res.data;
        setResult({
          riskLevel: scan.result.riskLevel,
          riskScore: scan.result.riskScore,
          confidence: scan.result.confidence,
          explanation: scan.result.explanation,
          suspiciousIndicators: scan.result.suspiciousIndicators || [],
          safetyAdvice: scan.result.safetyAdvice || [],
          technicalDetails: scan.result.technicalDetails,
          transcript: scan.transcript,
          fileName: scan.fileName,
          duration: scan.duration,
          scamType: scan.scamType,
          audioUrl: scan.audioUrl,
          createdAt: scan.createdAt
        });
        setAnalyzing(false);
        fetchHistory();
      }, 600);

    } catch (err: any) {
      clearInterval(progressInterval);
      setAnalyzing(false);
      console.error(err);
      setErrorAlert(err.response?.data?.message || err.message || 'Error occurred during call scanning.');
    }
  };

  // Delete Scan from history
  const handleDeleteScan = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this scan from history?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/scan/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchHistory();
      if (result && result._id === id) {
        setResult(null);
      }
    } catch (err) {
      console.error('Error deleting scan:', err);
      setErrorAlert('Failed to delete scan record.');
    }
  };

  // View historical scan result
  const handleViewScan = (scan: any) => {
    setResult({
      _id: scan._id,
      riskLevel: scan.result.riskLevel,
      riskScore: scan.result.riskScore,
      confidence: scan.result.confidence,
      explanation: scan.result.explanation,
      suspiciousIndicators: scan.result.suspiciousIndicators || [],
      safetyAdvice: scan.result.safetyAdvice || [],
      technicalDetails: scan.result.technicalDetails,
      transcript: scan.transcript,
      fileName: scan.fileName,
      duration: scan.duration,
      scamType: scan.scamType,
      audioUrl: scan.audioUrl,
      createdAt: scan.createdAt
    });
    // Set audio player url to historical file if served
    if (scan.audioUrl) {
      setAudioUrl(`http://localhost:5000${scan.audioUrl}`);
      setFileMetadata({
        name: scan.fileName,
        size: scan.result.technicalDetails?.fileSize || 'N/A',
        format: scan.result.technicalDetails?.format || 'WAV',
        duration: formatTime(scan.duration)
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Format seconds to MM:SS
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '00:00';
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Highlight dangerous words in transcript
  const highlightDangerousWords = (text: string) => {
    if (!text) return '';
    const dangerousWords = [
      'cbi', 'arrest', 'send money', 'otp', 'verification', 'police', 
      'customs', 'ed', 'jail', 'transfer', 'refundable', 'freeze', 
      'lakh', 'rupees', 'mdma', 'passport', 'lock', 'block', 'security deposit'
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
      case 'CRITICAL': return 'bg-cyber-danger/20 text-cyber-danger border-cyber-danger';
      case 'HIGH': return 'bg-cyber-warning/20 text-cyber-warning border-cyber-warning';
      case 'MEDIUM': return 'bg-cyber-purple/20 text-cyber-purple border-cyber-purple';
      default: return 'bg-cyber-success/20 text-cyber-success border-cyber-success';
    }
  };

  const getConfidenceRing = (percentage: number) => {
    if (percentage >= 85) return 'stroke-cyber-danger';
    if (percentage >= 50) return 'stroke-cyber-warning';
    return 'stroke-cyber-success';
  };

  // Canvas waveform visualizer setups
  const setupRecordingVisualizer = (stream: MediaStream) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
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
        if (!canvasRef.current || !recorderRef.current || recorderRef.current.state !== 'recording') {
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
          ctx.fillStyle = `rgba(6, 182, 212, ${0.4 + (dataArray[i]/255) * 0.6})`;
          ctx.fillRect(x, height - barHeight, barWidth - 2, barHeight);
          x += barWidth;
        }
      };

      draw();
    } catch (err) {
      console.error('Visualizer initialization error:', err);
    }
  };

  // Idle Visualizer (Pulse)
  useEffect(() => {
    if (!isPlaying && !isRecording && !analyzing && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      let animationId: number;
      const draw = () => {
        animationId = requestAnimationFrame(draw);
        const width = canvas.width;
        const height = canvas.height;
        ctx.clearRect(0, 0, width, height);
        
        const numBars = 35;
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

  // Playback Visualizer
  useEffect(() => {
    if (isPlaying && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      let animationId: number;
      const draw = () => {
        animationId = requestAnimationFrame(draw);
        const width = canvas.width;
        const height = canvas.height;
        ctx.clearRect(0, 0, width, height);
        
        const numBars = 35;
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

  // Analyzing Scan Visualizer
  useEffect(() => {
    if (analyzing && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      let animationId: number;
      let scanX = 0;
      
      const draw = () => {
        animationId = requestAnimationFrame(draw);
        const width = canvas.width;
        const height = canvas.height;
        ctx.clearRect(0, 0, width, height);
        
        const numBars = 35;
        const barWidth = width / numBars;
        for (let i = 0; i < numBars; i++) {
          const barHeight = Math.max(3, Math.sin(i * 0.4) * height * 0.2 + height * 0.35);
          ctx.fillStyle = 'rgba(139, 92, 246, 0.25)';
          ctx.fillRect(i * barWidth, height / 2 - barHeight / 2, barWidth - 3, barHeight);
        }
        
        scanX = (scanX + 4) % width;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00E5FF';
        
        const grad = ctx.createLinearGradient(scanX - 30, 0, scanX, 0);
        grad.addColorStop(0, 'rgba(0, 229, 255, 0)');
        grad.addColorStop(1, 'rgba(0, 229, 255, 0.6)');
        
        ctx.fillStyle = grad;
        ctx.fillRect(scanX - 30, 0, 30, height);
        ctx.fillStyle = '#00E5FF';
        ctx.fillRect(scanX, 0, 2.5, height);
        ctx.shadowBlur = 0;
      };
      
      draw();
      return () => cancelAnimationFrame(animationId);
    }
  }, [analyzing]);

  return (
    <div className="space-y-6 font-sans relative pb-12">
      {/* Dossier Report Modal Print Injection */}
      <style dangerouslySetInnerHTML={{__html: `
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
          #print-dossier .highlight-danger {
            background-color: #fee2e2 !important;
            color: #dc2626 !important;
            border: 1px solid #fca5a5 !important;
            animation: none !important;
          }
        }
      `}} />

      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-slate-100 flex items-center gap-3">
          <Volume2 className="w-8 h-8 text-cyber-cyan" /> AI Call Scam Detector
        </h1>
        <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">Identify vishing deepfakes, authority impersonations, and vocal threat markers in real time.</p>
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
          <CyberCard title="Input Audio Source" badge="Source">
            <div className="space-y-4">
              {/* Tab Selector */}
              <div className="flex bg-slate-950 p-1 border border-cyber-border rounded text-xs">
                <button 
                  onClick={() => { setActiveTab('record'); handleReset(); }}
                  className={`flex-1 py-1.5 rounded font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'record' ? 'bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/20' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Mic className="w-3.5 h-3.5" /> Record Call
                </button>
                <button 
                  onClick={() => { setActiveTab('upload'); handleReset(); }}
                  className={`flex-1 py-1.5 rounded font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'upload' ? 'bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/20' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Upload className="w-3.5 h-3.5" /> Upload File
                </button>
              </div>

              {/* Tab Contents: Record */}
              {activeTab === 'record' && (
                <div className="space-y-4">
                  {!audioUrl && !isRecording && (
                    <div className="border border-cyber-border/40 rounded-lg p-6 bg-slate-950/40 text-center flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full border border-cyber-border flex items-center justify-center mb-3">
                        <Mic className="w-6 h-6 text-slate-400" />
                      </div>
                      <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">Browser Recorder</p>
                      <p className="text-[10px] text-slate-500 mt-1 mb-4">Uses system microphone input</p>
                      <button 
                        onClick={startRecording}
                        className="w-full py-2 bg-cyber-cyan/10 border border-cyber-cyan text-cyber-cyan text-xs font-bold uppercase tracking-widest rounded hover:bg-cyber-cyan/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-cyber-cyan" /> Start Recording
                      </button>
                    </div>
                  )}

                  {isRecording && (
                    <div className="border border-cyber-cyan/30 rounded-lg p-6 bg-slate-950/40 text-center flex flex-col items-center relative overflow-hidden">
                      <div className="absolute top-2 right-2 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyber-danger animate-ping" />
                        <span className="text-[9px] font-bold text-cyber-danger font-mono uppercase tracking-widest">{recordStatus}</span>
                      </div>

                      <div className="w-12 h-12 rounded-full border border-cyber-cyan/50 bg-cyber-cyan/5 flex items-center justify-center mb-3 animate-pulse">
                        <Mic className="w-6 h-6 text-cyber-cyan" />
                      </div>
                      <p className="text-sm font-bold font-mono text-slate-200">{formatTime(recordingSeconds)}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 mb-4 font-mono">Recording: 00:00:00</p>
                      
                      <div className="flex gap-3 w-full">
                        <button 
                          onClick={stopRecording}
                          className="flex-1 py-2 bg-cyber-danger/10 border border-cyber-danger text-cyber-danger text-xs font-bold uppercase tracking-widest rounded hover:bg-cyber-danger/20 transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Square className="w-3.5 h-3.5 fill-cyber-danger" /> Stop
                        </button>
                        <button 
                          onClick={handleReset}
                          className="px-3 py-2 bg-slate-900 border border-cyber-border text-slate-400 text-xs font-bold rounded hover:border-slate-700 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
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
                        <button 
                          onClick={handleReset} 
                          className="text-slate-500 hover:text-cyber-danger transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Custom Audio Player */}
                      <div className="bg-slate-900/60 p-3 rounded border border-cyber-border/40 space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <button 
                            onClick={togglePlay}
                            className="w-8 h-8 rounded bg-cyber-cyan/10 border border-cyber-cyan/30 hover:bg-cyber-cyan/20 flex items-center justify-center text-cyber-cyan transition-colors"
                          >
                            {isPlaying ? <Pause className="w-4 h-4 fill-cyber-cyan" /> : <Play className="w-4 h-4 fill-cyber-cyan" />}
                          </button>
                          
                          {/* Seek Slider */}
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

                        {/* Volume controls */}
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
                        onClick={handleAnalyze}
                        disabled={analyzing}
                        className="w-full py-2 bg-slate-950 border border-cyber-cyan hover:bg-cyber-cyan/10 text-cyber-cyan text-xs font-bold uppercase tracking-widest rounded transition-all flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4" /> {analyzing ? 'Scanning...' : 'Send to AI analysis'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tab Contents: Upload */}
              {activeTab === 'upload' && (
                <div className="space-y-4">
                  {!audioUrl && (
                    <div className="relative border-2 border-dashed border-cyber-border hover:border-cyber-cyan/50 rounded-lg p-6 bg-slate-950/40 text-center flex flex-col items-center justify-center cursor-pointer transition-colors group">
                      <input 
                        type="file" 
                        accept=".mp3,.wav,.m4a,.webm"
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <Upload className="w-8 h-8 text-slate-500 group-hover:text-cyber-cyan transition-colors mb-2" />
                      <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">Select call recording</p>
                      <p className="text-[10px] text-slate-500 mt-1">MP3, WAV, M4A, or WEBM (Max 15MB)</p>
                    </div>
                  )}

                  {audioUrl && (
                    <div className="space-y-4 bg-slate-950/40 p-4 border border-cyber-border/40 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-slate-300 truncate max-w-[170px]">{fileMetadata?.name}</p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                            <span className="uppercase text-cyber-cyan">{fileMetadata?.format}</span>
                            <span>•</span>
                            <span>{fileMetadata?.size}</span>
                            <span>•</span>
                            <span>{fileMetadata?.duration}</span>
                          </div>
                        </div>
                        <button 
                          onClick={handleReset} 
                          className="text-slate-500 hover:text-cyber-danger transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Custom Audio Player */}
                      <div className="bg-slate-900/60 p-3 rounded border border-cyber-border/40 space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <button 
                            onClick={togglePlay}
                            className="w-8 h-8 rounded bg-cyber-cyan/10 border border-cyber-cyan/30 hover:bg-cyber-cyan/20 flex items-center justify-center text-cyber-cyan transition-colors"
                          >
                            {isPlaying ? <Pause className="w-4 h-4 fill-cyber-cyan" /> : <Play className="w-4 h-4 fill-cyber-cyan" />}
                          </button>
                          
                          {/* Seek Slider */}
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

                        {/* Volume controls */}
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
                        onClick={handleAnalyze}
                        disabled={analyzing}
                        className="w-full py-2 bg-slate-950 border border-cyber-cyan hover:bg-cyber-cyan/10 text-cyber-cyan text-xs font-bold uppercase tracking-widest rounded transition-all flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4" /> {analyzing ? 'Scanning...' : 'Send to AI analysis'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CyberCard>

          {/* AI Parameter Specs */}
          <CyberCard title="AI Waveform Engine" badge="ModelSpecs">
            <div className="space-y-3.5 text-xs font-mono">
              <div className="flex justify-between border-b border-cyber-border/20 pb-1.5">
                <span className="text-slate-500">VOICE SPECS</span>
                <span className="text-slate-300">128 Mel / 2048 FFT</span>
              </div>
              <div className="flex justify-between border-b border-cyber-border/20 pb-1.5">
                <span className="text-slate-500">ENGINE ID</span>
                <span className="text-cyber-cyan">Gemini-1.5-Flash</span>
              </div>
              <div className="flex justify-between border-b border-cyber-border/20 pb-1.5">
                <span className="text-slate-500">INPUT DURATION</span>
                <span className="text-slate-300">{fileMetadata ? fileMetadata.duration : 'Waiting...'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">STATUS</span>
                <span className={`uppercase font-bold ${isRecording ? 'text-cyber-danger' : analyzing ? 'text-cyber-purple' : isPlaying ? 'text-cyber-cyan' : 'text-slate-500'}`}>
                  {isRecording ? 'Recording' : analyzing ? 'Analyzing' : isPlaying ? 'Playing' : 'Idle'}
                </span>
              </div>
            </div>
          </CyberCard>
        </div>

        {/* Right Column Layout */}
        <div className="lg:col-span-2 space-y-6">
          {/* Audio HTML element */}
          <audio 
            ref={audioPlayerRef} 
            src={audioUrl || undefined} 
            onTimeUpdate={handleTimeUpdate} 
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleAudioEnded}
            className="hidden"
          />

          {/* Dynamic Waveform Visualizer */}
          <CyberCard title="Acoustic Threat Spectrometer" badge="Visualizer" glow={isPlaying || isRecording}>
            <div className="space-y-2">
              <canvas 
                ref={canvasRef} 
                className="w-full h-24 bg-slate-950/80 rounded border border-cyber-border/30"
                width={600}
                height={96}
              />
              <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                <span>SPECTROMETER ACTIVE</span>
                <span>STATE: {isRecording ? 'MICROPHONE STREAM' : isPlaying ? 'PLAYBACK SYNCHRONIZED' : analyzing ? 'SCANNING ARTIFACTS' : 'WAITING SOURCE'}</span>
              </div>
            </div>
          </CyberCard>

          {/* Scanning Progress */}
          {analyzing && (
            <CyberCard title="Vishing Core Processing..." badge="Active Scan" glow>
              <div className="space-y-4 py-3">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Processing audio signals & speech-to-text...</span>
                    <span className="text-cyber-cyan">{progress}%</span>
                  </div>
                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-cyber-border/40">
                    <div className="h-full bg-cyber-cyan transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>
            </CyberCard>
          )}

          {/* Results Output */}
          {result && !analyzing && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Risk score badge */}
                <div className="md:col-span-2">
                  <div className={`p-6 border rounded-lg flex flex-col justify-center items-center text-center h-full ${getRiskColor(result.riskLevel)}`}>
                    <ShieldAlert className="w-12 h-12 mb-3 animate-pulse" />
                    <h2 className="font-heading text-2xl font-extrabold uppercase tracking-widest">{result.riskLevel} THREAT</h2>
                    <p className="text-xs font-sans mt-2 max-w-sm leading-relaxed text-slate-200 font-bold uppercase tracking-wider">{result.scamType}</p>
                    <p className="text-xs font-sans mt-2 max-w-sm leading-relaxed text-slate-300">{result.explanation}</p>
                  </div>
                </div>

                {/* Score Circular gauge */}
                <div className="md:col-span-1">
                  <CyberCard title="AI Risk Index" className="flex flex-col items-center justify-center text-center h-full">
                    <div className="relative w-28 h-28 flex items-center justify-center mt-2 mx-auto">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="56" cy="56" r="44" stroke="#020617" strokeWidth="6" fill="transparent" />
                        <circle cx="56" cy="56" r="44" 
                          className={`${getConfidenceRing(result.riskScore)} transition-all duration-1000`} 
                          strokeWidth="6" 
                          fill="transparent" 
                          strokeDasharray={276}
                          strokeDashoffset={276 - (276 * result.riskScore) / 100}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold font-heading text-slate-100">{result.riskScore}%</span>
                        <span className="text-[7px] text-slate-400 font-mono tracking-widest">RISK INDEX</span>
                      </div>
                    </div>
                  </CyberCard>
                </div>
              </div>

              {/* AI Transcript */}
              <CyberCard title="AI Generated Voice Transcript" badge="SpeechToText">
                <div className="space-y-3 font-sans text-xs">
                  <div className="bg-[#020617] p-4 rounded border border-cyber-border leading-relaxed text-slate-300">
                    {highlightDangerousWords(result.transcript)}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    * Highlights identify dangerous threat keywords associated with digital arrests, legal intimidation, and financial extortion.
                  </div>
                </div>
              </CyberCard>

              {/* Audio Intelligence Panel */}
              <CyberCard title="Acoustic Intelligence Metrics" badge="Forensics">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                  <div className="p-3 bg-[#020617] border border-cyber-border rounded">
                    <span className="text-slate-500 block uppercase text-[9px] mb-1">Duration</span>
                    <span className="text-slate-200 font-bold">{formatTime(result.duration)}</span>
                  </div>
                  <div className="p-3 bg-[#020617] border border-cyber-border rounded">
                    <span className="text-slate-500 block uppercase text-[9px] mb-1">Speech Confidence</span>
                    <span className="text-cyber-cyan font-bold">{result.result?.confidence}%</span>
                  </div>
                  <div className="p-3 bg-[#020617] border border-cyber-border rounded">
                    <span className="text-slate-500 block uppercase text-[9px] mb-1">Language</span>
                    <span className="text-slate-200 font-bold">{result.result?.technicalDetails?.languageDetected || 'English (IN)'}</span>
                  </div>
                  <div className="p-3 bg-[#020617] border border-cyber-border rounded">
                    <span className="text-slate-500 block uppercase text-[9px] mb-1">Processing Time</span>
                    <span className="text-cyber-success font-bold">{result.result?.technicalDetails?.processingTime || '2.4s'}</span>
                  </div>
                </div>
              </CyberCard>

              {/* Flagged and Remedies */}
              <div className="grid md:grid-cols-2 gap-6">
                <CyberCard title="Flagged Threat Signatures" badge="Threats">
                  <ul className="space-y-2 text-xs text-slate-300">
                    {result.suspiciousIndicators?.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-cyber-danger font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CyberCard>

                <CyberCard title="Remedial Action Guide" badge="Safety">
                  <ul className="space-y-2 text-xs text-slate-300">
                    {result.safetyAdvice?.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-cyber-success font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CyberCard>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 border-t border-cyber-border/40 pt-4">
                <button className="px-4 py-2 bg-cyber-danger/10 border border-cyber-danger/40 text-cyber-danger text-xs font-bold rounded uppercase tracking-wider hover:bg-cyber-danger/20 transition-colors flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Block Caller Number
                </button>
                <button 
                  onClick={() => setActiveDossier(result)}
                  className="px-4 py-2 bg-slate-900 border border-cyber-border hover:border-cyber-cyan/50 text-slate-300 text-xs font-bold rounded uppercase tracking-wider transition-colors flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Export Evidence Dossier
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* History Section */}
      <div className="mt-8">
        <CyberCard title="Previous Call Analysis Logs" badge="Database History">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="border-b border-cyber-border text-slate-500 uppercase tracking-widest text-[9px]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">File Name</th>
                  <th className="py-3 px-4">Scam Type</th>
                  <th className="py-3 px-4 text-center">Risk Score</th>
                  <th className="py-3 px-4 text-center">Threat Level</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyber-border/40">
                {history.length > 0 ? (
                  history.map((scan) => (
                    <tr 
                      key={scan._id}
                      onClick={() => handleViewScan(scan)}
                      className="hover:bg-slate-900/40 transition-colors cursor-pointer text-slate-300"
                    >
                      <td className="py-3.5 px-4 font-mono text-[10px]">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          {new Date(scan.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-200 max-w-[200px] truncate">
                        {scan.fileName || scan.input}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-medium">
                        {scan.scamType || 'Unknown Scan'}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold">
                        <span className={scan.result?.riskScore >= 75 ? 'text-cyber-danger' : scan.result?.riskScore >= 50 ? 'text-cyber-warning' : 'text-cyber-success'}>
                          {scan.result?.riskScore}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2 py-0.5 border text-[9px] rounded font-bold uppercase tracking-wider ${getRiskBadgeColor(scan.result?.riskLevel)}`}>
                          {scan.result?.riskLevel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2.5">
                          <button 
                            onClick={() => handleViewScan(scan)}
                            className="p-1 text-slate-400 hover:text-cyber-cyan transition-colors"
                            title="Load analysis details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setActiveDossier(scan)}
                            className="p-1 text-slate-400 hover:text-cyber-success transition-colors"
                            title="Print Evidence Dossier Report"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={(e) => handleDeleteScan(scan._id, e)}
                            className="p-1 text-slate-500 hover:text-cyber-danger transition-colors"
                            title="Delete scan"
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
                      No call scans detected in database history.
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
                  <h2 className="text-base font-bold text-cyber-cyan uppercase tracking-widest font-heading">SENTINEL AI - DIGITAL FORENSIC EVIDENCE</h2>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">DOSSIER REPORT ID: REP-VOICE-{activeDossier._id?.substring(0, 8).toUpperCase() || 'NEW'}</p>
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
                  <span className="text-slate-200 font-bold">{user?.name || 'Authorized Officer'}</span>
                  <span className="text-[9px] font-mono text-slate-500 block">{user?.email || 'admin@sentinel.ai'}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">DATE GENERATED</span>
                  <span className="text-slate-200 font-mono font-bold">
                    {activeDossier.createdAt ? new Date(activeDossier.createdAt).toLocaleString() : new Date().toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">AUDIO FILENAME</span>
                  <span className="text-slate-200 font-bold truncate max-w-[150px] block">{activeDossier.fileName}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">AUDIO DURATION</span>
                  <span className="text-slate-200 font-bold">{formatTime(activeDossier.duration)}</span>
                </div>
              </div>

              {/* Cyber Risk Status Card */}
              <div className={`p-4 border rounded flex items-center justify-between ${getRiskColor(activeDossier.result?.riskLevel || activeDossier.riskLevel)}`}>
                <div className="space-y-1">
                  <h3 className="font-heading font-extrabold text-sm uppercase tracking-widest">{activeDossier.result?.riskLevel || activeDossier.riskLevel} RISK CLASSIFICATION</h3>
                  <p className="text-[10px] text-slate-300">Verified Scam Class: <strong>{activeDossier.scamType || 'Suspicious Threat'}</strong></p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold font-heading">{activeDossier.result?.riskScore || activeDossier.riskScore}%</span>
                  <span className="block text-[8px] font-mono text-slate-400 tracking-wider">THREAT PROBABILITY</span>
                </div>
              </div>

              {/* AI Transcript */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">FORENSIC AUDIO TRANSCRIPT</h4>
                <div className="bg-slate-900/60 p-4 border border-cyber-border/40 rounded leading-relaxed text-slate-300 font-sans max-h-40 overflow-y-auto">
                  {highlightDangerousWords(activeDossier.transcript)}
                </div>
              </div>

              {/* Threat markers list */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest text-cyber-danger">DETECTED FRAUD STRATEGIES</h4>
                  <ul className="space-y-1.5 list-disc pl-4 text-slate-300 text-[11px]">
                    {(activeDossier.result?.suspiciousIndicators || activeDossier.detectedThreats)?.map((marker: string, i: number) => (
                      <li key={i}>{marker}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest text-cyber-success">MITIGATION ACTIONS</h4>
                  <ul className="space-y-1.5 list-disc pl-4 text-slate-300 text-[11px]">
                    {activeDossier.result?.safetyAdvice?.map((advice: string, i: number) => (
                      <li key={i} className="text-slate-300">{advice}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Dossier footer / download button */}
              <div className="flex justify-between items-center border-t border-cyber-border/40 pt-4 mt-2">
                <span className="text-[8px] font-mono text-slate-500 tracking-widest uppercase">SENTINEL DIGITAL FRAUD PLATFORM v2.0 • CONFIDENTIAL EVIDENCE</span>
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

export default CallScanner;
