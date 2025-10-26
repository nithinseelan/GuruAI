import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, MicOff, SkipForward, CheckCircle, Volume2, RotateCcw, Video, VideoOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { qaService, type QAQuestion } from '@/services/qaService';
import { toast } from 'sonner';

// Use the QAQuestion type from the service
type Question = QAQuestion;

interface QASessionProps {
  sessionId: string;
  onComplete: () => void;
}

export const QASession: React.FC<QASessionProps> = ({ sessionId, onComplete }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [recordedResponse, setRecordedResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [muted, setMuted] = useState(false);
  const [mediaStatus, setMediaStatus] = useState<'initializing' | 'ready' | 'error'>('initializing');
  const [answers, setAnswers] = useState<Record<number, string>>({}); // Track all answers
  const { toast } = useToast();
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const camVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Initialize camera and microphone
  useEffect(() => {
    const startMedia = async () => {
      try {
        console.log('Requesting camera access...');
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        });
        
        console.log('Got media stream:', stream);
        mediaStreamRef.current = stream;
        
        // Try to assign to video element if available, otherwise it will be assigned later
        if (camVideoRef.current) {
          camVideoRef.current.srcObject = stream;
          await camVideoRef.current.play().catch(() => {});
          console.log('Video element assigned immediately');
        } else {
          console.log('Video element not ready yet, will assign later');
        }
        
        setMediaStatus('ready');
        setVideoOn(true);
        console.log('Camera initialization completed');
      } catch (err) {
        console.error('Failed to start media:', err);
        // Try audio-only if camera denied
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ 
            video: false, 
            audio: true 
          });
          mediaStreamRef.current = audioOnly;
          setVideoOn(false);
          setMediaStatus('ready');
          console.error('Camera access denied. Audio-only mode.');
        } catch (e2) {
          console.error('Failed to start audio-only:', e2);
          setError('Unable to access camera/microphone');
          setMediaStatus('error');
        }
      }
    };

    startMedia();

    return () => {
      mediaStreamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  // Fetch questions on mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        console.log('[QASession] Fetching questions for', sessionId);
        console.log('[QASession] Loading state before fetch:', loading);
        
        const response = await qaService.getQuestions(sessionId);
        console.log('[QASession] Response:', response);
        
        if (response.success && response.data?.questions) {
          setQuestions(response.data.questions);
          console.log('[QASession] Loaded', response.data.questions.length, 'questions');
          console.log('[QASession] Questions set:', response.data.questions);
        } else {
          console.log('[QASession] No questions in response, using fallback');
          // Fallback to hardcoded questions if service fails
          const fallbackQuestions = [
            {
              id: 1,
              agent_id: 1,
              agent_name: "Sarah",
              question_text: "Can you explain the main concept you just covered in simpler terms?",
              user_response: null,
              response_evaluation: null,
              asked_at: new Date().toISOString(),
              answered_at: null,
            },
            {
              id: 2,
              agent_id: 2,
              agent_name: "Alex",
              question_text: "How does this relate to real-world applications that students might encounter?",
              user_response: null,
              response_evaluation: null,
              asked_at: new Date().toISOString(),
              answered_at: null,
            },
            {
              id: 3,
              agent_id: 3,
              agent_name: "Jordan",
              question_text: "What should students focus on when studying this material for an exam?",
              user_response: null,
              response_evaluation: null,
              asked_at: new Date().toISOString(),
              answered_at: null,
            },
          ];
          setQuestions(fallbackQuestions);
          console.log('[QASession] Using fallback questions:', fallbackQuestions.length);
        }
      } catch (err) {
        console.error('[QASession] Failed to fetch questions:', err);
        console.log('[QASession] Using fallback questions due to error');
        // Use fallback questions even if there's an error
        const fallbackQuestions = [
          {
            id: 1,
            agent_id: 1,
            agent_name: "Sarah",
            question_text: "Can you explain the main concept you just covered in simpler terms?",
            user_response: null,
            response_evaluation: null,
            asked_at: new Date().toISOString(),
            answered_at: null,
          },
          {
            id: 2,
            agent_id: 2,
            agent_name: "Alex",
            question_text: "How does this relate to real-world applications that students might encounter?",
            user_response: null,
            response_evaluation: null,
            asked_at: new Date().toISOString(),
            answered_at: null,
          },
          {
            id: 3,
            agent_id: 3,
            agent_name: "Jordan",
            question_text: "What should students focus on when studying this material for an exam?",
            user_response: null,
            response_evaluation: null,
            asked_at: new Date().toISOString(),
            answered_at: null,
          },
        ];
        setQuestions(fallbackQuestions);
      } finally {
        console.log('[QASession] Setting loading to false');
        setLoading(false);
      }
    };

    console.log('[QASession] Starting to fetch questions...');
    fetchQuestions();
  }, [sessionId]);

  // Speak question when it changes
  useEffect(() => {
    if (questions.length > 0 && currentQuestionIndex < questions.length) {
      // Small delay to ensure UI renders first
      setTimeout(() => speakQuestion(questions[currentQuestionIndex]), 500);
    }
  }, [currentQuestionIndex, questions]);

  // Ensure video element gets the stream when it becomes available
  useEffect(() => {
    if (mediaStreamRef.current && camVideoRef.current && mediaStatus === 'ready') {
      // Make sure the video element has the stream
      if (camVideoRef.current.srcObject !== mediaStreamRef.current) {
        console.log('Assigning stream to video element (delayed)');
        camVideoRef.current.srcObject = mediaStreamRef.current;
        camVideoRef.current.play().catch(console.error);
      }
    }
  }, [mediaStatus, loading]); // Re-run when media status changes or loading completes

  // Callback to handle video element ref assignment
  const setVideoRef = useCallback((element: HTMLVideoElement | null) => {
    camVideoRef.current = element;
    if (element && mediaStreamRef.current && mediaStatus === 'ready') {
      console.log('Video element ref set, assigning stream');
      element.srcObject = mediaStreamRef.current;
      element.play().catch(console.error);
    }
  }, [mediaStatus]);

  const speakQuestion = useCallback(async (question: Question) => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    setIsSpeaking(true);

    try {
      const text = question.question_text;
      const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
      
      console.log('Using ElevenLabs TTS with API key:', apiKey ? 'Present' : 'Missing');
      
      if (!apiKey) {
        throw new Error('ElevenLabs API key not found in environment variables');
      }
      
      // Use ElevenLabs API for high-quality, human-like voice
      const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/pNInz6obpgDQGcFmaJgB', {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': apiKey
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
            style: 0.0,
            use_speaker_boost: true
          }
        })
      });

      console.log('ElevenLabs API response status:', response.status);

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        console.log('Playing ElevenLabs audio, size:', audioBlob.size, 'bytes');
        
        audio.onended = () => {
          console.log('ElevenLabs speech ended');
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
        };
        
        audio.onerror = (error) => {
          console.error('ElevenLabs speech error:', error);
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
          // Fallback to Web Speech API
          fallbackToWebSpeech(text);
        };
        
        await audio.play();
        console.log('ElevenLabs audio playback started');
      } else {
        const errorText = await response.text();
        console.error('ElevenLabs API error response:', errorText);
        throw new Error(`ElevenLabs API failed: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.warn('ElevenLabs TTS failed, falling back to Web Speech API:', error);
      fallbackToWebSpeech(question.question_text);
    }
  }, []);

  const fallbackToWebSpeech = useCallback((text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Get available voices and select the best available one
    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = null;
    
    // Prioritize the most natural-sounding voices available
    const preferredVoices = [
      'Google UK English Female',
      'Google UK English Male', 
      'Google US English Female',
      'Google US English Male',
      'Microsoft Zira Desktop - English (United States)',
      'Microsoft Hazel Desktop - English (Great Britain)',
      'Microsoft Susan Desktop - English (United States)',
      'Alex',
      'Samantha',
      'Victoria',
      'Daniel',
      'Moira',
      'Karen',
      'Fiona',
      'Tessa'
    ];
    
    // Try to find a preferred voice
    for (const voiceName of preferredVoices) {
      selectedVoice = voices.find(voice => voice.name.includes(voiceName));
      if (selectedVoice) break;
    }
    
    // Fallback to any English voice if preferred ones aren't available
    if (!selectedVoice) {
      selectedVoice = voices.find(voice => 
        voice.lang.startsWith('en') && 
        (voice.name.includes('Female') || voice.name.includes('Male'))
      );
    }
    
    // Apply voice if found
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    // Optimize speech parameters for more natural sound
    utterance.rate = 0.8;         // Slower for more natural pace
    utterance.pitch = 1.0;         // Neutral pitch
    utterance.volume = 0.8;        // Comfortable volume
    utterance.lang = 'en-US';      // Ensure English pronunciation

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    speechSynthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, []);

  const startRecording = async () => {
    try {
      // Stop any existing recognition first
      if (mediaRecorderRef.current) {
        try {
          if (typeof mediaRecorderRef.current.stop === 'function') {
            mediaRecorderRef.current.stop();
          }
        } catch (e) {
          console.log('No active recognition to stop');
        }
      }
      
      // Use Web Speech API directly for real-time transcription
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = true; // Keep listening until manually stopped
        recognition.interimResults = true; // Show interim results
        recognition.lang = 'en-US';
        
        // Track all final transcripts separately
        let allFinalTranscripts: string[] = [];
        
        recognition.onstart = () => {
          setIsRecording(true);
          setError(null);
          setRecordedResponse(''); // Clear previous response
          allFinalTranscripts = []; // Reset transcripts
          console.log('Speech recognition started');
        };
        
        recognition.onresult = (event: any) => {
          let interimTranscript = '';
          
          // Collect all final results
          for (let i = 0; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              // Store final transcripts if not already stored
              if (!allFinalTranscripts[i]) {
                allFinalTranscripts[i] = transcript;
              }
            } else if (i === event.results.length - 1) {
              // Only show interim for the latest result
              interimTranscript = transcript;
            }
          }
          
          // Combine all final transcripts + current interim
          const fullTranscript = allFinalTranscripts.filter(Boolean).join(' ') + 
                                 (interimTranscript ? ' ' + interimTranscript : '');
          
          setRecordedResponse(fullTranscript.trim());
          console.log('Transcribed:', fullTranscript.trim());
        };
        
        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          if (event.error !== 'no-speech' && event.error !== 'aborted') {
            setIsRecording(false);
            setError('Speech recognition failed. Please try again.');
          }
        };
        
        recognition.onend = () => {
          console.log('Speech recognition ended');
          // Only restart if user hasn't clicked stop
          if (isRecording && mediaRecorderRef.current === recognition) {
            console.log('Auto-restarting recognition...');
            setTimeout(() => {
              if (isRecording && mediaRecorderRef.current === recognition) {
                try {
                  recognition.start();
                } catch (e) {
                  console.log('Recognition restart failed:', e);
                  setIsRecording(false);
                }
              }
            }, 100);
          }
        };
        
        mediaRecorderRef.current = recognition;
        recognition.start();
      } else {
        // Fallback to manual input if speech recognition not available
        const manualResponse = prompt('Speech recognition not supported. Please type your response:');
        if (manualResponse) {
          setRecordedResponse(manualResponse);
        }
      }
    } catch (err) {
      console.error('Failed to start recording:', err);
      setError('Failed to start recording');
    }
  };

  const stopRecording = () => {
    console.log('Stopping recording...');
    setIsRecording(false); // Set this FIRST to prevent restart
    
    if (mediaRecorderRef.current) {
      try {
        if (typeof mediaRecorderRef.current.stop === 'function') {
          mediaRecorderRef.current.stop();
        }
      } catch (e) {
        console.log('Error stopping recognition:', e);
      }
      mediaRecorderRef.current = null; // Clear the reference
    }
  };

  // Camera control functions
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
          
          setVideoOn(true);
        }
      } catch (e) {
        console.error('Failed to enable camera:', e);
        setError('Failed to enable camera');
      }
    }
  };

  const handleToggleMute = () => {
    const stream = mediaStreamRef.current;
    if (!stream) return;
    
    stream.getAudioTracks().forEach(track => {
      track.enabled = !track.enabled;
    });
    setMuted(!muted);
  };

  const submitResponse = async () => {
    if (!recordedResponse.trim()) {
      setError('Please record a response first');
      return;
    }

    const currentQuestion = questions[currentQuestionIndex];
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Stop recording if still active
      if (isRecording) {
        stopRecording();
      }
      
      // Save the answer locally
      const updatedAnswers = {
        ...answers,
        [currentQuestionIndex]: recordedResponse
      };
      setAnswers(updatedAnswers);
      
      console.log('[QASession] Answer saved for question', currentQuestionIndex);
      
      toast({
        title: "Answer Recorded",
        description: "Moving to next question...",
      });
      
      // Move to next question or complete
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setRecordedResponse('');
        setError(null);
      } else {
        // All questions answered - save to database
        console.log('[QASession] All answers collected, saving to database...');
        
        // Combine questions with their answers
        const questionsWithAnswers = questions.map((q, index) => ({
          question: q.question_text,
          type: q.type || 'question',
          difficulty: q.difficulty || 'intermediate',
          user_answer: updatedAnswers[index] || ''
        }));
        
        // Save to database
        try {
          await qaService.saveQAAnswers(sessionId, questionsWithAnswers);
          console.log('[QASession] Answers saved successfully');
        } catch (saveError) {
          console.error('[QASession] Failed to save answers:', saveError);
        }
        
        toast({
          title: "Q&A Complete!",
          description: "Great job! Your answers have been saved.",
        });
        
        onComplete();
      }
    } catch (err) {
      console.error('[QASession] Failed to submit response:', err);
      setError('Failed to submit response. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const skipQuestion = () => {
    // Stop recording if active
    if (isRecording) {
      stopRecording();
    }
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setRecordedResponse('');
      setError(null);
    } else {
      onComplete();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 animate-fade-in">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Preparing Q&A session...</p>
          </div>
        </Card>
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 animate-fade-in border-destructive">
          <div className="text-center">
            <p className="text-destructive font-medium mb-4">{error}</p>
            <Button onClick={onComplete} variant="outline">
              Continue to Results
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 animate-fade-in">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">No questions available.</p>
            <p className="text-xs text-muted-foreground mb-4">
              Debug: loading={loading.toString()}, error={error || 'none'}, questions={questions.length}
            </p>
            <Button onClick={onComplete}>
              Continue to Results
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
              Student Q&A Session
            </h1>
            <p className="text-muted-foreground">
              Answer questions from AI students to complete your session
            </p>
          </motion.div>
        </div>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="text-muted-foreground">
              {Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}% Complete
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-muted rounded-full h-2">
            <motion.div
              className="bg-primary h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.5, delay: 0.2 }}
            />
          </div>
        </motion.div>

        {/* Main Q&A Card */}
        <Card className="overflow-hidden border-2 border-primary/20">
          {/* Video Grid - Student and Teacher (Fixed, outside AnimatePresence) */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 p-4">
            {/* Student "Video" Box - Like Zoom participant */}
            <div className="relative bg-gradient-to-br from-primary/10 to-secondary/10 aspect-video flex items-center justify-center rounded-lg">
              {/* Student Avatar Circle */}
              <div className="w-32 h-32 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                <span className="text-5xl font-bold">
                  {currentQuestion.agent_name.charAt(0)}
                </span>
              </div>
              
              {/* Student Name Tag (bottom left, like Zoom) */}
              <div className="absolute bottom-2 left-2 bg-black/70 text-white px-3 py-1 rounded text-sm flex items-center gap-2">
                {isSpeaking && (
                  <Volume2 className="w-4 h-4 animate-pulse text-green-400" />
                )}
                <span>{currentQuestion.agent_name}</span>
                {isSpeaking && <span className="text-green-400">(speaking...)</span>}
              </div>

              {/* Replay button (top right) */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => speakQuestion(currentQuestion)}
                disabled={isSpeaking}
                className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>

            {/* Teacher Camera */}
            <div className="relative bg-black rounded-lg aspect-video overflow-hidden">
              {mediaStatus === 'initializing' && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">Starting camera...</p>
                  </div>
                </div>
              )}
              
              {mediaStatus === 'error' && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted">
                  <div className="text-center">
                    <VideoOff className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">Camera unavailable</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        setMediaStatus('initializing');
                        setError(null);
                        
                        try {
                          const stream = await navigator.mediaDevices.getUserMedia({ 
                            video: true, 
                            audio: true 
                          });
                          
                          mediaStreamRef.current = stream;
                          
                          if (camVideoRef.current) {
                            camVideoRef.current.srcObject = stream;
                            await camVideoRef.current.play().catch(() => {});
                            setMediaStatus('ready');
                            setVideoOn(true);
                          }
                        } catch (err) {
                          console.error('Retry failed:', err);
                          setError('Camera retry failed. Please check permissions.');
                          setMediaStatus('error');
                        }
                      }}
                    >
                      Retry Camera
                    </Button>
                  </div>
                </div>
              )}
              
              {mediaStatus === 'ready' && (
                <>
                  <video
                    ref={setVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover transition-opacity duration-300 ${!videoOn ? 'opacity-20' : 'opacity-100'}`}
                    style={{ 
                      backgroundColor: '#000',
                      transform: 'scaleX(-1)' // Mirror the video like a selfie camera
                    }}
                    onLoadedMetadata={() => {
                      console.log('Video metadata loaded');
                      if (camVideoRef.current) {
                        console.log('Video dimensions:', camVideoRef.current.videoWidth, 'x', camVideoRef.current.videoHeight);
                        console.log('Video srcObject:', camVideoRef.current.srcObject);
                      }
                    }}
                    onCanPlay={() => {
                      console.log('Video can play');
                    }}
                    onPlaying={() => {
                      console.log('Video is playing');
                    }}
                    onError={(e) => {
                      console.error('Video error:', e);
                      setError('Camera error occurred');
                    }}
                    onLoadStart={() => {
                      console.log('Video load started');
                    }}
                    onLoadedData={() => {
                      console.log('Video data loaded');
                    }}
                  />
                  
                  {!videoOn && (
                    <div className="absolute inset-0 flex items-center justify-center bg-muted">
                      <div className="text-center">
                        <VideoOff className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Camera off</p>
                      </div>
                    </div>
                  )}
                </>
              )}
              
              {/* Teacher Name Tag */}
              <div className="absolute bottom-2 left-2 bg-black/70 text-white px-3 py-1 rounded text-sm flex items-center gap-2">
                <span>You</span>
                {isRecording && (
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-red-400 text-xs">REC</span>
                  </div>
                )}
                {videoOn && mediaStatus === 'ready' && (
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-green-400 text-xs">LIVE</span>
                  </div>
                )}
              </div>
              
              {/* Camera Controls */}
              <div className="absolute top-2 right-2 flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleVideo}
                  className="bg-black/50 hover:bg-black/70 text-white"
                >
                  {videoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleMute}
                  className="bg-black/50 hover:bg-black/70 text-white"
                >
                  {muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>

          {/* Question Content (Animated) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <div className="p-6 bg-card">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">Question:</h3>
                  <p className="text-lg leading-relaxed bg-muted/50 rounded-lg p-4">
                    "{currentQuestion.question_text}"
                  </p>
                </div>

                {/* Response Input */}
                {recordedResponse && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-lg p-4 mb-6"
                  >
                    <p className="text-sm font-medium text-green-900 dark:text-green-100 mb-2">Your Response:</p>
                    <p className="text-sm text-green-800 dark:text-green-200">{recordedResponse}</p>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 mb-6"
                  >
                    <p className="text-sm text-destructive">{error}</p>
                  </motion.div>
                )}

                {/* Control Buttons */}
                <div className="flex items-center gap-3">
                  <Button
                    onClick={isRecording ? stopRecording : startRecording}
                    variant={isRecording ? 'destructive' : 'default'}
                    className="flex-1"
                    size="lg"
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="w-5 h-5 mr-2" />
                        Stop Recording
                      </>
                    ) : (
                      <>
                        <Mic className="w-5 h-5 mr-2" />
                        Record Answer
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={submitResponse}
                    disabled={!recordedResponse || isSubmitting}
                    variant="default"
                    className="flex-1"
                    size="lg"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        {currentQuestionIndex < questions.length - 1 ? 'Submit & Next' : 'Submit & Finish'}
                      </>
                    )}
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={skipQuestion}
                    disabled={isSubmitting}
                    size="lg"
                  >
                    <SkipForward className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </Card>

        {/* Hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center text-sm text-muted-foreground mt-6"
        >
          <p>💡 Take your time to think through your response before recording</p>
        </motion.div>
      </div>
    </div>
  );
};
