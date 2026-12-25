import { Loader2, RotateCcw, Volume2, X, ZoomIn } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';

import { resolveMediaUrl } from '../exam-answers';
import { playExamAudio, type PortalExamQuestion } from '../portal-modules-api';

type Media = NonNullable<PortalExamQuestion['media']>;

function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function ImageLightbox({
  src,
  alt = 'Gambar diperbesar',
  onClose,
}: {
  src: string | null;
  alt?: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [src, onClose]);

  if (!src) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label="Tutup gambar"
        onClick={onClose}
        className="absolute top-4 right-4 rounded-full"
      >
        <X className="size-4" aria-hidden="true" />
      </Button>
      <img
        src={src}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] max-w-[95vw] rounded-xl bg-background object-contain shadow-2xl"
      />
    </div>
  );
}

function LimitedAudio({
  examId,
  audio,
  src,
  onPlayConsume,
  onPlayReset,
  previewMode,
}: {
  examId?: string;
  audio: NonNullable<Media['audio']>;
  src: string;
  onPlayConsume?: (mediaId: string) => Promise<number>;
  onPlayReset?: (mediaId: string) => void;
  previewMode?: boolean;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [played, setPlayed] = useState(audio.played);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const left = Math.max(0, audio.maxPlays - played);
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const play = async () => {
    const el = ref.current;
    if (!el || left <= 0 || playing || busy) return;
    setBusy(true);
    try {
      el.currentTime = 0;
      await el.play();
      if (onPlayConsume) {
        const nextPlayed = await onPlayConsume(audio.id);
        setPlayed(nextPlayed);
      } else if (examId) {
        const res = await playExamAudio(examId, audio.id);
        setPlayed(res.played);
      } else {
        setPlayed((p) => p + 1);
      }
    } catch (e) {
      el.pause();
      el.currentTime = 0;
      setPlaying(false);
      toast.error((e as Error).message || 'Gagal memutar audio');
    } finally {
      setBusy(false);
    }
  };

  const resetPreview = () => {
    if (ref.current) {
      ref.current.pause();
      ref.current.currentTime = 0;
    }
    setPlaying(false);
    setCurrentTime(0);
    setPlayed(0);
    onPlayReset?.(audio.id);
  };

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border bg-muted/20 p-3">
      <audio
        ref={ref}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="sm"
          disabled={busy || playing || left <= 0}
          onClick={() => void play()}
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Volume2 className="size-4" aria-hidden="true" />
          )}
          {playing ? 'Sedang diputar...' : 'Putar audio'}
        </Button>
        <span className="text-xs font-medium text-muted-foreground">
          {left > 0
            ? `Sisa ${left} dari ${audio.maxPlays} kali putar`
            : 'Batas putar sudah habis'}
        </span>
        {previewMode && played > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={resetPreview}
            className="ml-auto"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset putar
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-[width] duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span>
          {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
        </span>
      </div>
    </div>
  );
}

export function QuestionMedia({
  examId,
  media,
  mediaUrlBuilder,
  onPlayConsume,
  onPlayReset,
  previewMode,
}: {
  examId?: string;
  media?: Media;
  mediaUrlBuilder?: (mediaId: string) => string;
  onPlayConsume?: (mediaId: string) => Promise<number>;
  onPlayReset?: (mediaId: string) => void;
  previewMode?: boolean;
}) {
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);
  if (!media) return null;

  const audioSrc = media.audio
    ? resolveMediaUrl(media.audio.url || media.audio.id, examId, mediaUrlBuilder)
    : null;

  return (
    <>
      <div className="flex flex-col gap-3">
        {media.images.map((raw, idx) => {
          const src = resolveMediaUrl(raw, examId, mediaUrlBuilder);
          return (
            <button
              key={`${raw}-${idx}`}
              type="button"
              onClick={() => setZoomSrc(src)}
              className="group relative overflow-hidden rounded-xl border bg-muted/20 text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              aria-label={`Perbesar gambar soal ${idx + 1}`}
            >
              <img
                src={src}
                alt={`Gambar soal ${idx + 1}`}
                className="max-h-80 w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
              />
              <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs text-white opacity-85 transition-opacity group-hover:opacity-100">
                <ZoomIn className="size-3.5" aria-hidden="true" />
                Perbesar
              </span>
            </button>
          );
        })}
        {media.audio &&
          audioSrc &&
          (media.audio.maxPlays > 0 ? (
            <LimitedAudio
              key={`${media.audio.id}-${media.audio.played}`}
              examId={examId}
              audio={media.audio}
              src={audioSrc}
              onPlayConsume={onPlayConsume}
              onPlayReset={onPlayReset}
              previewMode={previewMode}
            />
          ) : (
            <audio controls src={audioSrc} className="w-full" />
          ))}
      </div>
      <ImageLightbox src={zoomSrc} alt="Gambar soal" onClose={() => setZoomSrc(null)} />
    </>
  );
}
