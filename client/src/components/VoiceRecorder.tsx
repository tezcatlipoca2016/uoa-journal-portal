import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Mic, Square, Play, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface VoiceRecorderProps {
  onTranscriptionComplete: (text: string) => void;
  disabled?: boolean;
}

export function VoiceRecorder({ onTranscriptionComplete, disabled = false }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [playbackUrl, setPlaybackUrl] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setPlaybackUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.success('Recording started');
    } catch (error) {
      toast.error('Failed to access microphone. Please check permissions.');
      console.error('Microphone access error:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success('Recording stopped');
    }
  };

  const transcribeAudio = async () => {
    if (!audioBlob) {
      toast.error('No audio recorded');
      return;
    }

    const maxAudioBytes = 16 * 1024 * 1024;
    if (audioBlob.size > maxAudioBytes) {
      toast.error('Recording is too large. Please keep it under 16 MB.');
      return;
    }

    setIsTranscribing(true);
    try {
      const audioBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read the recording'));
        reader.readAsDataURL(audioBlob);
      });

      const transcriptionResponse = await fetch('/api/audio/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType: audioBlob.type || 'audio/webm',
          language: 'en',
        }),
      });

      if (!transcriptionResponse.ok) {
        const payload = await transcriptionResponse.json().catch(() => ({}));
        throw new Error(payload.error || 'Failed to transcribe audio');
      }

      const { text } = await transcriptionResponse.json();
      onTranscriptionComplete(text);
      setAudioBlob(null);
      setPlaybackUrl('');
      toast.success('Transcription complete');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to transcribe audio');
      console.error('Transcription error:', error);
    } finally {
      setIsTranscribing(false);
    }
  };

  const clearRecording = () => {
    setAudioBlob(null);
    setPlaybackUrl('');
    audioChunksRef.current = [];
  };

  return (
    <div className="flex flex-col gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <div className="flex gap-2 flex-wrap">
        {!isRecording && !audioBlob ? (
          <Button
            onClick={startRecording}
            disabled={disabled}
            variant="default"
            size="sm"
            className="gap-2"
          >
            <Mic className="w-4 h-4" />
            Start Recording
          </Button>
        ) : isRecording ? (
          <Button
            onClick={stopRecording}
            variant="destructive"
            size="sm"
            className="gap-2"
          >
            <Square className="w-4 h-4" />
            Stop Recording
          </Button>
        ) : null}

        {audioBlob && (
          <>
            <Button
              onClick={transcribeAudio}
              disabled={isTranscribing}
              variant="default"
              size="sm"
              className="gap-2"
            >
              {isTranscribing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Transcribing...
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Transcribe
                </>
              )}
            </Button>
            <Button
              onClick={clearRecording}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </Button>
          </>
        )}
      </div>

      {playbackUrl && (
        <div className="flex items-center gap-2">
          <Play className="w-4 h-4 text-slate-600" />
          <audio src={playbackUrl} controls className="flex-1 h-8" />
        </div>
      )}
    </div>
  );
}
