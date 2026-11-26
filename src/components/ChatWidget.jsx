import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Video, X } from 'lucide-react';
import { WS_BASE } from '../api/client';
import VideoCallModal from './VideoCallModal.jsx';

const SUGGESTIONS = [
  'I have a fever and cough',
  'What does a CBC test check?',
  'I need to talk to a human',
];

export default function ChatWidget({ patientId }) {
  const [open, setOpen] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm MediCare AI. Describe your symptoms and I'll help — I can also escalate you to a human specialist.",
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [handoff, setHandoff] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [connected, setConnected] = useState(false);

  const wsRef = useRef(null);
  const bottomRef = useRef(null);

  // Animated "Need help? Use me!" popup
  useEffect(() => {
    const t = setTimeout(() => setShowPopup(true), 3000);
    const t2 = setTimeout(() => setShowPopup(false), 12000);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, []);

  // WebSocket lifecycle
  useEffect(() => {
    const ws = new WebSocket(`${WS_BASE}/ws/chat/${patientId}`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'message') {
          setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);
          if (data.handoff_required) setHandoff(true);
        }
      } catch {
        /* ignore malformed frames */
      } finally {
        setTyping(false);
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [patientId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  const send = (text) => {
    const message = (text ?? input).trim();
    if (!message) return;
    setMessages((prev) => [...prev, { role: 'user', content: message }]);
    setInput('');
    setTyping(true);
    setShowPopup(false);

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'message', message }));
    } else {
      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: 'Connection lost. Please refresh the page and try again.',
          },
        ]);
      }, 400);
    }
  };

  return (
    <>
      {showPopup && !open && (
        <button className="chat-popup" onClick={() => setOpen(true)}>
          Need help? Use me! 👋
        </button>
      )}

      <button
        className="chat-fab"
        onClick={() => {
          setOpen((v) => !v);
          setShowPopup(false);
        }}
        aria-label="Open chat"
      >
        {open ? <X size={24} /> : <Bot size={26} />}
      </button>

      {open && (
        <div className="chat-window">
          <div className="bg-gradient-to-r from-brand-600 to-brand-800 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot size={18} />
              <div>
                <p className="text-sm font-semibold leading-tight">MediCare Assistant</p>
                <p className="text-[11px] text-brand-100">
                  {connected ? 'Online · LangGraph agents' : 'Reconnecting…'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setCallOpen(true)}
              className="bg-white/15 hover:bg-white/25 rounded-xl px-3 py-1.5 text-xs font-semibold flex items-center gap-1"
            >
              <Video size={14} /> Video
            </button>
          </div>

          {handoff && (
            <div className="handoff-banner bg-rose-50 border-b border-rose-100 px-4 py-2 text-[12px] text-rose-700 font-medium">
              A human specialist has been notified and will join shortly.
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-slate-50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`chat-message flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-brand-600 text-white rounded-br-md'
                      : 'bg-white text-slate-700 border border-slate-100 rounded-bl-md'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-100 rounded-2xl px-4 py-3">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-2 bg-slate-50">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-[11px] bg-white border border-slate-200 rounded-full px-3 py-1 text-slate-600 hover:border-brand-300 hover:text-brand-700"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-slate-100 px-3 py-3 bg-white"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your symptoms…"
              className="flex-1 text-sm outline-none px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:border-brand-400"
            />
            <button
              type="submit"
              className="h-10 w-10 grid place-items-center rounded-xl bg-brand-600 text-white hover:bg-brand-700"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <VideoCallModal open={callOpen} onClose={() => setCallOpen(false)} />
    </>
  );
}