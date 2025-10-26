import { useEffect, useRef, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  FileUp, 
  ChevronLeft, 
  ChevronRight,
  Play,
  Square,
  Loader2,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

interface LocalMediaEmbeddedProps {
  sessionId: string;
  onPresentationStart?: () => void;
  onPresentationEnd?: () => void;
}

const LocalMediaEmbedded = ({ 
  sessionId, 
  onPresentationStart, 
  onPresentationEnd 
}: LocalMediaEmbeddedProps) => {
  const camVideoRef = useRef<HTMLVideoElement | null>(null);
  const camPipRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const slideContainerRef = useRef<HTMLDivElement | null>(null);
  const slideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<any>(null);

  const [status, setStatus] = useState<'initializing' | 'ready' | 'presenting' | 'stopped'>('initializing');
  const [muted, setMuted] = useState(false);
  const [videoOn, setVideoOn] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [slidesUrl, setSlidesUrl] = useState<string | null>(null);
  const [slidePage, setSlidePage] = useState<number>(1);
  const [totalSlides, setTotalSlides] = useState<number | null>(null);
  const [slidesUploading, setSlidesUploading] = useState(false);
  const [showingSlides, setShowingSlides] = useState(false);
  const [goToSlideValue, setGoToSlideValue] = useState('');

  // Initialize camera and microphone
  useEffect(() => {
    const startMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        });
        mediaStreamRef.current = stream;
        
        if (camVideoRef.current) {
          camVideoRef.current.srcObject = stream;
          await camVideoRef.current.play().catch(() => {});
        }
        
        setStatus('ready');
        setVideoOn(true);
      } catch (err) {
        // Try audio-only if camera denied
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ 
            video: false, 
            audio: true 
          });
          mediaStreamRef.current = audioOnly;
          setVideoOn(false);
          setStatus('ready');
          toast.error('Camera access denied. Audio-only mode.');
        } catch (e2) {
          console.error('Failed to start media:', e2);
          setErrorMsg('Unable to access camera/microphone');
          setStatus('stopped');
        }
      }
    };

    startMedia();

    return () => {
      mediaStreamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  // Load pdf.js library
  const ensurePdfJs = async () => {
    const w = window as any;
    if (w.pdfjsLib) return w.pdfjsLib;
    
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load PDF library'));
      document.head.appendChild(script);
    });
    
    const lib = (window as any).pdfjsLib;
    if (lib) {
      lib.GlobalWorkerOptions.workerSrc = 
        'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    }
    return lib;
  };

  // Load PDF when slides URL changes
  useEffect(() => {
    if (!slidesUrl) return;
    
    let canceled = false;
    const loadPdf = async () => {
      try {
        const pdfjsLib = await ensurePdfJs();
        const response = await fetch(slidesUrl);
        const buffer = await response.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
        
        if (canceled) return;
        
        pdfDocRef.current = doc;
        setTotalSlides(doc.numPages);
        setSlidePage(1);
        renderSlide(1);
      } catch (e) {
        console.error('Failed to load PDF:', e);
        toast.error('Failed to load slides');
      }
    };
    
    loadPdf();
    return () => { canceled = true; };
  }, [slidesUrl]);

  // Render current slide with high quality
  const renderSlide = async (pageNum?: number) => {
    try {
      const doc = pdfDocRef.current;
      const container = slideContainerRef.current;
      const canvas = slideCanvasRef.current;
      
      if (!doc || !container || !canvas) return;
      
      const page = await doc.getPage(pageNum || slidePage);
      const viewport = page.getViewport({ scale: 1 });
      
      const containerWidth = container.clientWidth;
      const containerHeight = container.clientHeight;
      const scale = Math.min(
        containerWidth / viewport.width,
        containerHeight / viewport.height
      );
      
      // Use device pixel ratio for high DPI displays (Retina, etc.)
      const dpr = window.devicePixelRatio || 1;
      const outputScale = dpr * 2; // 2x for extra sharpness
      
      const scaledViewport = page.getViewport({ scale: scale * outputScale });
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;
      
      // Set canvas internal size (high resolution)
      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;
      
      // Set canvas display size (scaled down for crisp rendering)
      canvas.style.width = `${scaledViewport.width / outputScale}px`;
      canvas.style.height = `${scaledViewport.height / outputScale}px`;
      
      await page.render({
        canvasContext: ctx,
        viewport: scaledViewport,
      }).promise;
    } catch (e) {
      console.warn('Failed to render slide:', e);
    }
  };

  useEffect(() => {
    if (showingSlides) {
      renderSlide();
      // Clear the go-to input when slide changes via other means
      setGoToSlideValue('');
    }
  }, [slidePage, showingSlides]);

  // Re-render slide on container resize for quality
  useEffect(() => {
    const container = slideContainerRef.current;
    if (!container || !showingSlides) return;

    const resizeObserver = new ResizeObserver(() => {
      renderSlide();
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [showingSlides, slidePage]);

  // Handle slides file upload
  const handleSlidesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setSlidesUploading(true);
      
      // For now, create a local URL (in production, you'd upload to your backend)
      const url = URL.createObjectURL(file);
      setSlidesUrl(url);
      setShowingSlides(true);
      
      // Bind camera to PiP when showing slides
      if (videoOn && mediaStreamRef.current && camPipRef.current) {
        camPipRef.current.srcObject = mediaStreamRef.current;
        await camPipRef.current.play().catch(() => {});
      }
      
      toast.success('Slides loaded successfully!');
    } catch (err) {
      console.error('Slides upload failed:', err);
      toast.error('Failed to load slides');
    } finally {
      setSlidesUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Navigation (circular)
  const gotoPrevSlide = () => {
    if (!showingSlides || !totalSlides) return;
    const next = slidePage - 1;
    // Loop to last slide if going before first
    setSlidePage(next < 1 ? totalSlides : next);
  };

  const gotoNextSlide = () => {
    if (!showingSlides || !totalSlides) return;
    const next = slidePage + 1;
    // Loop to first slide if going past last
    setSlidePage(next > totalSlides ? 1 : next);
  };

  const handleGoToSlide = () => {
    const slideNum = parseInt(goToSlideValue, 10);
    if (isNaN(slideNum) || !totalSlides) return;
    
    const clampedSlide = Math.max(1, Math.min(slideNum, totalSlides));
    setSlidePage(clampedSlide);
    setGoToSlideValue(''); // Clear input after navigation
    toast.success(`Jumped to slide ${clampedSlide}`);
  };

  // Keyboard navigation
  useEffect(() => {
    if (!showingSlides) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        gotoPrevSlide();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        gotoNextSlide();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showingSlides, slidePage, totalSlides]);

  // Toggle mute
  const handleToggleMute = () => {
    const stream = mediaStreamRef.current;
    if (!stream) return;
    
    stream.getAudioTracks().forEach(track => {
      track.enabled = !track.enabled;
    });
    setMuted(!muted);
  };

  // Toggle video
  const handleToggleVideo = async () => {
    const stream = mediaStreamRef.current;
    if (!stream) return;

    if (videoOn) {
      // Turn off video
      stream.getVideoTracks().forEach(track => {
        track.stop();
        stream.removeTrack(track);
      });
      setVideoOn(false);
      if (camVideoRef.current) {
        camVideoRef.current.srcObject = null;
      }
      if (camPipRef.current) {
        camPipRef.current.srcObject = null;
      }
    } else {
      // Turn on video
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: false 
        });
        const [videoTrack] = videoStream.getVideoTracks();
        
        if (videoTrack) {
          stream.addTrack(videoTrack);
          
          if (camVideoRef.current) {
            camVideoRef.current.srcObject = stream;
            await camVideoRef.current.play().catch(() => {});
          }
          
          if (showingSlides && camPipRef.current) {
            camPipRef.current.srcObject = stream;
            await camPipRef.current.play().catch(() => {});
          }
          
          setVideoOn(true);
        }
      } catch (e) {
        console.error('Failed to enable camera:', e);
        toast.error('Failed to enable camera');
      }
    }
  };

  // Start presenting
  const startPresenting = () => {
    try {
      if (!mediaStreamRef.current) throw new Error('No media stream');
      
      const audioStream = new MediaStream(
        mediaStreamRef.current.getAudioTracks()
      );
      
      const recorder = new MediaRecorder(audioStream);
      recordedChunksRef.current = [];
      
      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };
      
      recorder.start();
      recorderRef.current = recorder;
      setPresenting(true);
      setStatus('presenting');
      onPresentationStart?.();
      
      toast.success('Presentation started!', {
        description: 'AI is now analyzing your delivery',
      });
    } catch (e) {
      console.error('Failed to start recording:', e);
      toast.error('Failed to start presentation');
    }
  };

  // Upload recording to backend
  const uploadRecording = async (blob: Blob) => {
    try {
      const formData = new FormData();
      formData.append('file', blob, 'recording.webm');
      formData.append('session_id', sessionId);

      const response = await fetch('http://localhost:8000/api/uploads/upload-recording', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      console.log('Upload successful:', result);
      
      // Trigger processing
      await processRecording();
      
      return result;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  // Process recording with AI
  const processRecording = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/sessions/${sessionId}/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Processing failed');
      }

      const result = await response.json();
      console.log('Processing complete:', result);
      
      toast.success('AI analysis complete!', {
        description: 'Your session has been analyzed',
      });
      
      return result;
    } catch (error) {
      console.error('Processing error:', error);
      toast.error('Failed to process recording', {
        description: 'Please try again or contact support',
      });
      throw error;
    }
  };

  // Stop presenting
  const stopPresenting = async () => {
    try {
      const recorder = recorderRef.current;
      if (!recorder) return;

      await new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
        recorder.stop();
      });

      const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
      console.log('Recording complete:', blob.size, 'bytes');
      
      recordedChunksRef.current = [];
      recorderRef.current = null;
      setPresenting(false);
      setStatus('stopped');
      
      toast.success('Presentation ended!', {
        description: 'Uploading and processing your session...',
      });
      
      // Upload the recording
      try {
        await uploadRecording(blob);
      } catch (error) {
        console.error('Failed to upload recording:', error);
        toast.error('Upload failed', {
          description: 'Recording saved locally but not uploaded',
        });
      }
      
      onPresentationEnd?.();
    } catch (e) {
      console.error('Failed to stop recording:', e);
      toast.error('Failed to stop presentation');
    }
  };

  // Bind camera to PiP when showing slides
  useEffect(() => {
    if (showingSlides && videoOn && camPipRef.current && mediaStreamRef.current) {
      camPipRef.current.srcObject = mediaStreamRef.current;
      camPipRef.current.play().catch(() => {});
    }
  }, [showingSlides, videoOn]);

  return (
    <div className="space-y-4">
      {/* Video Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative w-full rounded-2xl overflow-hidden bg-black shadow-soft aspect-video"
      >
        {/* Slides View (when presenting with slides) */}
        {showingSlides && (
          <div
            ref={slideContainerRef}
            className="absolute inset-0 flex items-center justify-center bg-gray-900"
          >
            <canvas ref={slideCanvasRef} className="max-w-full max-h-full" />
          </div>
        )}

        {/* Camera View (primary when not showing slides) */}
        <video
          ref={camVideoRef}
          muted
          playsInline
          style={{ transform: 'scaleX(-1)' }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            !showingSlides ? 'opacity-100' : 'opacity-0'
          } ${!videoOn ? 'opacity-20' : ''}`}
        />

        {/* Picture-in-Picture (camera when showing slides) */}
        {showingSlides && videoOn && (
          <motion.video
            ref={camPipRef}
            muted
            playsInline
            initial={{ opacity: 0, scale: 0.8, scaleX: -0.8 }}
            animate={{ opacity: 1, scale: 1, scaleX: -1 }}
            className="absolute bottom-4 right-4 w-48 h-28 md:w-64 md:h-36 bg-black/60 rounded-xl shadow-medium object-cover border-2 border-white/20"
          />
        )}

        {/* Status Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium shadow-lg">
          <span
            className={`inline-block w-1.5 h-1.5 rounded-full ${
              status === 'ready'
                ? 'bg-green-400'
                : status === 'presenting'
                ? 'bg-red-500 animate-pulse'
                : status === 'initializing'
                ? 'bg-yellow-400'
                : 'bg-gray-400'
            }`}
          />
          <span className="leading-none">
            {status === 'ready' && 'Ready'}
            {status === 'presenting' && 'Presenting'}
            {status === 'initializing' && 'Initializing...'}
            {status === 'stopped' && 'Stopped'}
          </span>
          {status === 'ready' && <CheckCircle2 className="w-3 h-3" />}
        </div>

        {/* Slide Counter */}
        {showingSlides && totalSlides && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium shadow-lg"
          >
            <span className="leading-none">{slidePage} / {totalSlides}</span>
          </motion.div>
        )}

        {/* Camera Off Indicator */}
        {showingSlides && !videoOn && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium shadow-lg">
            <span className="leading-none">Camera Off</span>
          </div>
        )}
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-wrap items-center gap-3 justify-between"
      >
        {/* Media Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant={muted ? 'secondary' : 'default'}
            size="sm"
            onClick={handleToggleMute}
            disabled={status === 'initializing'}
            className="rounded-full"
          >
            {muted ? (
              <MicOff className="w-4 h-4 mr-2" />
            ) : (
              <Mic className="w-4 h-4 mr-2" />
            )}
            {muted ? 'Unmute' : 'Mute'}
          </Button>

          <Button
            variant={videoOn ? 'default' : 'secondary'}
            size="sm"
            onClick={handleToggleVideo}
            disabled={status === 'initializing'}
            className="rounded-full"
          >
            {videoOn ? (
              <Video className="w-4 h-4 mr-2" />
            ) : (
              <VideoOff className="w-4 h-4 mr-2" />
            )}
            Camera
          </Button>

          {/* Slides Upload/Controls */}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleSlidesUpload}
          />

          {!showingSlides ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={slidesUploading || presenting}
              className="rounded-full"
            >
              {slidesUploading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <FileUp className="w-4 h-4 mr-2" />
              )}
              Upload Slides
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={gotoPrevSlide}
                disabled={presenting}
                className="rounded-full"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={gotoNextSlide}
                disabled={presenting}
                className="rounded-full"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              
              {/* Go to slide input */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-full">
                <span className="text-xs text-muted-foreground font-medium">Go to:</span>
                <input
                  type="number"
                  min={1}
                  max={totalSlides || undefined}
                  value={goToSlideValue}
                  onChange={(e) => setGoToSlideValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleGoToSlide();
                    }
                  }}
                  onFocus={(e) => e.target.select()}
                  placeholder={`1-${totalSlides}`}
                  disabled={presenting}
                  className="w-16 h-6 px-2 text-xs text-center bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleGoToSlide}
                  disabled={!goToSlideValue || presenting}
                  className="h-6 px-2 text-xs"
                >
                  Go
                </Button>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowingSlides(false);
                  setSlidesUrl(null);
                  setTotalSlides(null);
                  setSlidePage(1);
                  pdfDocRef.current = null;
                }}
                disabled={presenting}
                className="rounded-full"
              >
                <Square className="w-4 h-4 mr-2" />
                Stop Slides
              </Button>
            </>
          )}
        </div>

        {/* Presentation Control */}
        <div>
          {!presenting ? (
            <Button
              size="lg"
              onClick={startPresenting}
              disabled={status !== 'ready'}
              className="rounded-full font-semibold shadow-medium"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Presenting
            </Button>
          ) : (
            <Button
              size="lg"
              variant="destructive"
              onClick={stopPresenting}
              className="rounded-full font-semibold shadow-medium"
            >
              <Square className="w-5 h-5 mr-2" />
              End Presentation
            </Button>
          )}
        </div>
      </motion.div>

      {/* Error Message */}
      {errorMsg && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
        >
          <AlertCircle className="w-4 h-4" />
          <span>{errorMsg}</span>
        </motion.div>
      )}
    </div>
  );
};

export default LocalMediaEmbedded;
