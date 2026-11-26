import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';

/**
 * Mock WebRTC call. Uses the real browser media stack for the local preview
 * and a synthetic "remote" tile, so no signalling server is required.
 */
export default function VideoCallModal({ open, onClose, peerName = 'Care Specialist' }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('connecting');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setStatus('connected');
      } catch {
        if (!cancelled) setStatus('denied');
      }
    })();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  const toggleTrack = (kind, value) => {
    streamRef.current?.getTracks().forEach((track) => {
      if (track.kind === kind) track.enabled = value;
    });
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-900/80 backdrop-blur-sm grid place-items-center p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-slate-950 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900">
          <div>
            <p className="text-white font-semibold">Video consultation</p>
            <p className="text-xs text-slate-400">
              {status === 'connected'
                ? `Connected with ${peerName} (mock peer)`
                : status === 'denied'
                ? 'Camera/mic permission denied — audio-only mode'
                : 'Connecting…'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white text-sm font-semibold"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4">
          <div className="relative rounded-2xl overflow-hidden bg-slate-800 aspect-video">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            {!camOn && (
              <div className="absolute inset-0 grid place-items-center bg-slate-900 text-slate-500 text-sm">
                Camera off
              </div>
            )}
            <span className="absolute bottom-2 left-2 text-[11px] bg-black/60 text-white px-2 py-1 rounded-md">
              You
            </span>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-video bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800">
            <div className="absolute inset-0 grid place-items-center text-white/80 text-sm font-medium">
              {peerName} · remote feed
            </div>
            <span className="absolute bottom-2 left-2 text-[11px] bg-black/60 text-white px-2 py-1 rounded-md">
              Remote (mock)
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 py-5 bg-slate-900">
          <button
            onClick={() => {
              setMicOn((v) => {
                toggleTrack('audio', !v);
                return !v;
              });
            }}
            className={`h-12 w-12 rounded-full grid place-items-center transition ${
              micOn ? 'bg-slate-700 text-white' : 'bg-rose-600 text-white'
            }`}
          >
            {micOn ? <Mic size={20} /> : <MicOff size={20} />}
          </button>

          <button
            onClick={() => {
              setCamOn((v) => {
                toggleTrack('video', !v);
                return !v;
              });
            }}
            className={`h-12 w-12 rounded-full grid place-items-center transition ${
              camOn ? 'bg-slate-700 text-white' : 'bg-rose-600 text-white'
            }`}
          >
            {camOn ? <Video size={20} /> : <VideoOff size={20} />}
          </button>

          <button
            onClick={onClose}
            className="h-12 px-6 rounded-full bg-rose-600 text-white font-semibold flex items-center gap-2 hover:bg-rose-700"
          >
            <PhoneOff size={18} /> End call
          </button>
        </div>
      </div>
    </div>
  );
}