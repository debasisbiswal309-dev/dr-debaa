import { useState, useRef, useEffect } from "react";

// ✅ Point this to your deployed backend URL on Render.com
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

const WELCOME_MSG = {
  role: "assistant",
  content: `Hey there! 👋 I'm **Dr. Deba**, your personal AI health companion.

Tell me what's bothering you — whether it's a headache, stomach ache, fatigue, skin issue, or anything else. I'll help you understand what might be going on, suggest some home remedies, and let you know when it's time to see a real doctor.

*What health concern can I help you with today?*`,
};

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: "5px", alignItems: "center", padding: "4px 0" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399", animation: "bounce 1.2s infinite", animationDelay: `${i * 0.2}s` }} />
      ))}
    </div>
  );
}

function MessageBubble({ msg }) {
  const isUser = msg.role === "user";
  const formatText = (text) => {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      line = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
      return (<span key={i}><span dangerouslySetInnerHTML={{ __html: line }} />{i < lines.length - 1 && <br />}</span>);
    });
  };
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: 16, animation: "fadeSlideIn 0.3s ease" }}>
      {!isUser && (
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #059669, #34d399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, marginRight: 10, flexShrink: 0, boxShadow: "0 0 12px rgba(52,211,153,0.4)" }}>🩺</div>
      )}
      <div style={{ maxWidth: "75%", padding: "13px 17px", borderRadius: isUser ? "20px 4px 20px 20px" : "4px 20px 20px 20px", background: isUser ? "linear-gradient(135deg, #059669, #10b981)" : "rgba(255,255,255,0.06)", border: isUser ? "none" : "1px solid rgba(255,255,255,0.1)", color: "#f0fdf4", fontSize: 14.5, lineHeight: 1.65, backdropFilter: "blur(10px)", boxShadow: isUser ? "0 4px 20px rgba(5,150,105,0.3)" : "0 2px 12px rgba(0,0,0,0.2)" }}>
        {formatText(msg.content)}
      </div>
      {isUser && (
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #1d4ed8, #60a5fa)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, marginLeft: 10, flexShrink: 0 }}>🧑</div>
      )}
    </div>
  );
}

const QUICK_PROMPTS = [
  "I have a headache and feel tired",
  "My stomach hurts after eating",
  "I can't sleep well lately",
  "I have a sore throat and mild fever",
  "I feel anxious and stressed",
  "I have skin rashes on my arm",
];

export default function HealthAIApp() {
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    const userMsg = { role: "user", content: userText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    const newHistory = [...history, { role: "user", content: userText }];
    try {
      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newHistory }),
      });
      const data = await response.json();
      const reply = data.reply || "Sorry, I couldn't process that. Please try again.";
      const assistantMsg = { role: "assistant", content: reply };
      setMessages((prev) => [...prev, assistantMsg]);
      setHistory([...newHistory, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Oops! Something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };
  const resetChat = () => { setMessages([WELCOME_MSG]); setHistory([]); setInput(""); };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0a0f1e 0%, #0d1f1a 50%, #050d0a 100%)", fontFamily: "'Georgia', 'Times New Roman', serif", display: "flex", flexDirection: "column", alignItems: "center", padding: "0", position: "relative", overflow: "hidden" }}>
      <style>{`
        @keyframes bounce { 0%, 80%, 100% { transform: translateY(0); } 40% { transform: translateY(-8px); } }
        @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse-ring { 0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(52,211,153,0.5); } 70% { transform: scale(1); box-shadow: 0 0 0 12px rgba(52,211,153,0); } 100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(52,211,153,0); } }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: rgba(52,211,153,0.3); border-radius: 2px; }
        textarea { resize: none; } textarea:focus { outline: none; }
        .quick-btn:hover { background: rgba(52,211,153,0.15) !important; border-color: rgba(52,211,153,0.5) !important; color: #34d399 !important; transform: translateY(-1px); }
      `}</style>

      {/* Background blobs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-10%", left: "-10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(5,150,105,0.12) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "-10%", right: "-10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)" }} />
      </div>

      {/* Header */}
      <div style={{ width: "100%", maxWidth: 680, padding: "20px 24px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "linear-gradient(135deg, #059669, #34d399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, animation: "pulse-ring 2.5s infinite", boxShadow: "0 0 20px rgba(52,211,153,0.35)" }}>🩺</div>
          <div>
            <div style={{ color: "#34d399", fontSize: 20, fontWeight: "bold", letterSpacing: "0.5px" }}>Dr. Deba</div>
            <div style={{ color: "rgba(52,211,153,0.6)", fontSize: 11, letterSpacing: "1.5px", textTransform: "uppercase", fontFamily: "monospace" }}>AI Health Companion</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 20, padding: "5px 12px" }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#34d399", boxShadow: "0 0 6px #34d399" }} />
            <span style={{ color: "#34d399", fontSize: 11, fontFamily: "monospace" }}>Online</span>
          </div>
          <button onClick={resetChat} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "rgba(255,255,255,0.5)", padding: "6px 12px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>New Chat</button>
        </div>
      </div>

      {/* Disclaimer */}
      <div style={{ width: "100%", maxWidth: 680, margin: "0 24px 12px", padding: "8px 16px", background: "rgba(251,191,36,0.07)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 8, display: "flex", gap: 8, alignItems: "center", zIndex: 1 }}>
        <span style={{ fontSize: 13 }}>⚠️</span>
        <span style={{ color: "rgba(251,191,36,0.8)", fontSize: 11.5, fontFamily: "monospace" }}>For informational purposes only. Not a substitute for professional medical advice.</span>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, width: "100%", maxWidth: 680, overflowY: "auto", padding: "12px 24px", zIndex: 1, maxHeight: "calc(100vh - 320px)", minHeight: 300 }}>
        {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #059669, #34d399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🩺</div>
            <div style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "4px 20px 20px 20px", padding: "12px 18px" }}><TypingDots /></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div style={{ width: "100%", maxWidth: 680, padding: "0 24px 12px", zIndex: 1 }}>
          <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "monospace", marginBottom: 8, letterSpacing: "1px", textTransform: "uppercase" }}>Quick start</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {QUICK_PROMPTS.map((p, i) => (
              <button key={i} className="quick-btn" onClick={() => sendMessage(p)} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 20, color: "rgba(255,255,255,0.6)", padding: "7px 14px", cursor: "pointer", fontSize: 12.5, fontFamily: "Georgia, serif", transition: "all 0.2s ease" }}>{p}</button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{ width: "100%", maxWidth: 680, padding: "12px 24px 24px", zIndex: 1 }}>
        <div style={{ display: "flex", gap: 12, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(52,211,153,0.25)", borderRadius: 16, padding: "12px 14px", backdropFilter: "blur(20px)", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}>
          <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey} placeholder="Describe your symptoms or health concern..." rows={2} style={{ flex: 1, background: "transparent", border: "none", color: "#f0fdf4", fontSize: 14.5, fontFamily: "Georgia, serif", lineHeight: 1.6 }} />
          <button onClick={() => sendMessage()} disabled={!input.trim() || loading} style={{ width: 44, height: 44, borderRadius: 12, background: input.trim() && !loading ? "linear-gradient(135deg, #059669, #34d399)" : "rgba(255,255,255,0.07)", border: "none", cursor: input.trim() && !loading ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, transition: "all 0.2s ease", flexShrink: 0, alignSelf: "flex-end", boxShadow: input.trim() && !loading ? "0 4px 16px rgba(5,150,105,0.4)" : "none" }}>
            {loading ? "⏳" : "➤"}
          </button>
        </div>
        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: 11, marginTop: 8, fontFamily: "monospace" }}>Press Enter to send · Shift+Enter for new line</div>
      </div>
    </div>
  );
}
