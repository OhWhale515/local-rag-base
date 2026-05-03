"use client";

import { useState, useEffect, useRef } from "react";

const DOCUMENTS = [
  { id: 1, name: "Merger_Agreement_2026.pdf", pages: 142, size: "4.2 MB", indexed: true, chunks: 340 },
  { id: 2, name: "Deposition_Transcript_Kowalski.pdf", pages: 88, size: "2.1 MB", indexed: true, chunks: 211 },
  { id: 3, name: "Patent_Application_US2026-114.pdf", pages: 56, size: "1.8 MB", indexed: true, chunks: 134 },
  { id: 4, name: "Settlement_Terms_FinAlpha.pdf", pages: 31, size: "0.9 MB", indexed: true, chunks: 78 },
];

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources?: { doc: string; page: number; excerpt: string }[];
  timestamp: Date;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: "assistant",
    content: "Good morning. I have indexed 4 documents (621 total chunks). Your knowledge base is secured locally — no data leaves this device. How can I assist with your case today?",
    timestamp: new Date(),
  },
];

const SAMPLE_QA: Record<string, { answer: string; sources: { doc: string; page: number; excerpt: string }[] }> = {
  "What are the merger terms?": {
    answer: "The merger agreement stipulates a share exchange ratio of 1.42:1, with an aggregate transaction value of approximately $2.4 billion. Key conditions include: (1) regulatory clearance from the FTC and DOJ, (2) approval from no less than 67% of outstanding shares, and (3) completion of satisfactory due diligence on disclosed IP portfolios by June 30, 2026.",
    sources: [
      { doc: "Merger_Agreement_2026.pdf", page: 14, excerpt: "Section 4.2 — The Exchange Ratio shall be 1.42 shares of Acquiror Common Stock for each share of Target Common Stock..." },
      { doc: "Merger_Agreement_2026.pdf", page: 38, excerpt: "Section 9.1 — Closing Conditions: Regulatory Approval. The parties shall have obtained all necessary consents from the FTC..." },
    ],
  },
  "Summarize the deposition": {
    answer: "The Kowalski deposition (88 pages) covers three primary areas: (1) Mr. Kowalski's role as CFO during the period Q1 2023–Q3 2024, during which the contested transactions occurred; (2) his knowledge of off-balance-sheet entities; and (3) his communications with the audit committee. Notably, on page 54, Mr. Kowalski acknowledges awareness of the Cayman subsidiary but disputes authorization of transfers.",
    sources: [
      { doc: "Deposition_Transcript_Kowalski.pdf", page: 54, excerpt: "Q: Were you aware of the existence of Cayman Islands entity FinCo Alpha LLC? A: I was aware of its existence, yes, but I did not authorize..." },
      { doc: "Deposition_Transcript_Kowalski.pdf", page: 71, excerpt: "Q: Did you communicate concerns to the audit committee? A: I raised the issue informally in November 2023..." },
    ],
  },
  "What are the settlement terms?": {
    answer: "The proposed settlement with FinAlpha includes: a total payment of $18.5M over 36 months, admission of no wrongdoing, mutual release of all claims arising before March 2026, and a 3-year non-compete within the structured credit market. The settlement is contingent on court approval and requires a 90-day comment period.",
    sources: [
      { doc: "Settlement_Terms_FinAlpha.pdf", page: 3, excerpt: "Section 2 — Settlement Amount. FinAlpha agrees to pay $18,500,000 in three annual installments of $6,166,667..." },
      { doc: "Settlement_Terms_FinAlpha.pdf", page: 11, excerpt: "Section 7 — Non-Competition. For a period of 36 months following the Effective Date, FinAlpha shall not engage in..." },
    ],
  },
};

const SUGGESTIONS = ["What are the merger terms?", "Summarize the deposition", "What are the settlement terms?", "Find IP claims in the patent"];

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "center", padding: "4px 0" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", animation: `bounce 1.2s ${i * 0.2}s infinite` }} />
      ))}
    </div>
  );
}

export default function LocalRAGBase() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [docs, setDocs] = useState(DOCUMENTS);
  const [expandedSource, setExpandedSource] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (text?: string) => {
    const content = text || input.trim();
    if (!content) return;
    setInput("");

    const userMsg: Message = { id: Date.now(), role: "user", content, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));

    const qa = SAMPLE_QA[content];
    const assistantMsg: Message = {
      id: Date.now() + 1,
      role: "assistant",
      content: qa?.answer || `I searched across all ${docs.length} documents (${docs.reduce((a, d) => a + d.chunks, 0)} chunks). Based on the indexed content, I found relevant information related to your query. For a precise answer, please ensure the relevant documents have been fully indexed. This is a demo response — in production, Ollama + LangChain + ChromaDB would process your query against actual PDF content.`,
      sources: qa?.sources,
      timestamp: new Date(),
    };

    setIsTyping(false);
    setMessages(prev => [...prev, assistantMsg]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(f => f.name.endsWith(".pdf"));
    if (files.length) {
      const newDocs = files.map((f, i) => ({
        id: docs.length + i + 1,
        name: f.name,
        pages: Math.floor(Math.random() * 80) + 20,
        size: (f.size / 1024 / 1024).toFixed(1) + " MB",
        indexed: false,
        chunks: 0,
      }));
      setDocs(prev => [...prev, ...newDocs]);
      // Simulate indexing
      setTimeout(() => {
        setDocs(prev => prev.map(d => d.indexed ? d : { ...d, indexed: true, chunks: Math.floor(Math.random() * 200) + 50 }));
      }, 2500);
    }
  };

  return (
    <div style={{ background: "#070d12", minHeight: "100vh", fontFamily: "'Inter', -apple-system, sans-serif", color: "#e2e8f0", display: "flex", flexDirection: "column" }}>
      {/* BG */}
      <div style={{ position: "fixed", inset: 0, backgroundImage: "linear-gradient(rgba(16,185,129,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.025) 1px, transparent 1px)", backgroundSize: "48px 48px", pointerEvents: "none" }} />

      {/* Header */}
      <header style={{ borderBottom: "1px solid rgba(16,185,129,0.15)", padding: "0 24px", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(7,13,18,0.95)", backdropFilter: "blur(16px)", position: "sticky", top: 0, zIndex: 50, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⚖️</div>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#10b981" }}>LexRAG</span>
          <span style={{ fontSize: 10, color: "#374151", letterSpacing: "0.12em" }}>LOCAL RAG · AIR-GAPPED · LAWYERS ONLY</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 20, padding: "4px 12px" }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }} />
            <span style={{ fontSize: 10, color: "#10b981" }}>Ollama llama3.2 · Local</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {["No Internet", "No Cloud", "Encrypted"].map(s => (
              <span key={s} style={{ fontSize: 9, background: "rgba(16,185,129,0.07)", color: "#6b7280", border: "1px solid rgba(16,185,129,0.12)", padding: "3px 8px", borderRadius: 10 }}>🔒 {s}</span>
            ))}
          </div>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", flex: 1, overflow: "hidden", height: "calc(100vh - 58px)" }}>
        {/* Left: Document Vault */}
        <div style={{ borderRight: "1px solid rgba(16,185,129,0.12)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Drop Zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            style={{ margin: 16, border: `2px dashed ${dragging ? "rgba(16,185,129,0.6)" : "rgba(16,185,129,0.2)"}`, borderRadius: 10, padding: "20px 16px", textAlign: "center", background: dragging ? "rgba(16,185,129,0.07)" : "rgba(16,185,129,0.03)", transition: "all 0.2s", cursor: "pointer", flexShrink: 0 }}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>📄</div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>Drop PDFs here to index</div>
            <div style={{ fontSize: 9, color: "#374151", marginTop: 3 }}>All processing is local</div>
          </div>

          <div style={{ padding: "0 16px 8px", fontSize: 10, color: "#6b7280", letterSpacing: "0.12em" }}>INDEXED DOCUMENTS · {docs.length}</div>
          <div style={{ flex: 1, overflowY: "auto", padding: "0 8px" }}>
            {docs.map(doc => (
              <div key={doc.id} style={{ background: "rgba(16,185,129,0.04)", border: "1px solid rgba(16,185,129,0.1)", borderRadius: 10, padding: "12px 14px", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ fontSize: 11, fontWeight: 500, color: "#e2e8f0", lineHeight: 1.3, flex: 1, wordBreak: "break-all" }}>{doc.name}</div>
                  {doc.indexed
                    ? <span style={{ fontSize: 9, color: "#10b981", marginLeft: 6, flexShrink: 0 }}>✓</span>
                    : <span style={{ fontSize: 9, color: "#f59e0b", marginLeft: 6, flexShrink: 0, animation: "pulse 1s infinite" }}>↻</span>}
                </div>
                <div style={{ display: "flex", gap: 8, fontSize: 9, color: "#4b5563" }}>
                  <span>{doc.pages}pp</span>
                  <span>·</span>
                  <span>{doc.size}</span>
                  <span>·</span>
                  <span>{doc.indexed ? `${doc.chunks} chunks` : "Indexing..."}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Model info */}
          <div style={{ borderTop: "1px solid rgba(16,185,129,0.1)", padding: 14, flexShrink: 0 }}>
            <div style={{ fontSize: 10, color: "#374151", lineHeight: 1.6 }}>
              <div>Model: <span style={{ color: "#10b981" }}>llama3.2:3b</span></div>
              <div>Embedder: <span style={{ color: "#6b7280" }}>nomic-embed-text</span></div>
              <div>Store: <span style={{ color: "#6b7280" }}>ChromaDB (local)</span></div>
              <div>Framework: <span style={{ color: "#6b7280" }}>LangChain</span></div>
            </div>
          </div>
        </div>

        {/* Right: Chat */}
        <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 28px" }}>
            {messages.map((msg, idx) => (
              <div key={msg.id} style={{ marginBottom: 24, display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{ maxWidth: "80%", background: msg.role === "user" ? "rgba(16,185,129,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${msg.role === "user" ? "rgba(16,185,129,0.25)" : "rgba(255,255,255,0.07)"}`, borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", padding: "14px 18px" }}>
                  {msg.role === "assistant" && (
                    <div style={{ fontSize: 9, color: "#10b981", letterSpacing: "0.15em", marginBottom: 8 }}>LEXRAG · llama3.2</div>
                  )}
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.75, color: "#e2e8f0" }}>{msg.content}</p>
                </div>

                {/* Sources */}
                {msg.sources && msg.sources.length > 0 && (
                  <div style={{ maxWidth: "80%", marginTop: 8 }}>
                    <button onClick={() => setExpandedSource(expandedSource === idx ? null : idx)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 10, color: "#6b7280", padding: 0, marginBottom: 6 }}>
                      {expandedSource === idx ? "▼" : "▶"} {msg.sources.length} source{msg.sources.length > 1 ? "s" : ""} cited
                    </button>
                    {expandedSource === idx && msg.sources.map((s, si) => (
                      <div key={si} style={{ background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 8, padding: "10px 14px", marginBottom: 6 }}>
                        <div style={{ fontSize: 10, color: "#10b981", marginBottom: 4 }}>📄 {s.doc} — p.{s.page}</div>
                        <div style={{ fontSize: 11, color: "#6b7280", fontStyle: "italic" }}>"{s.excerpt}"</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div style={{ display: "flex", alignItems: "flex-start", marginBottom: 24 }}>
                <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px 16px 16px 4px", padding: "14px 18px" }}>
                  <div style={{ fontSize: 9, color: "#10b981", letterSpacing: "0.15em", marginBottom: 8 }}>LEXRAG · Searching documents...</div>
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          <div style={{ padding: "0 28px 12px", display: "flex", gap: 8, flexWrap: "wrap" }}>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => sendMessage(s)} style={{ background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.18)", borderRadius: 16, padding: "6px 14px", fontSize: 11, color: "#10b981", cursor: "pointer", transition: "all 0.2s" }}>{s}</button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: "12px 28px 20px", borderTop: "1px solid rgba(16,185,129,0.1)" }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
                placeholder="Ask a legal question about your documents..."
                style={{ flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, padding: "13px 18px", fontSize: 13, color: "#e2e8f0", outline: "none", resize: "none" }}
              />
              <button onClick={() => sendMessage()} disabled={!input.trim()} style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.35)", borderRadius: 12, padding: "13px 18px", fontSize: 13, color: "#10b981", cursor: input.trim() ? "pointer" : "not-allowed", opacity: input.trim() ? 1 : 0.5, fontWeight: 600, transition: "all 0.2s" }}>Send</button>
            </div>
            <div style={{ fontSize: 10, color: "#374151", marginTop: 8, textAlign: "center" }}>All queries processed locally · No data transmitted · End-to-end encrypted storage</div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        @keyframes bounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: rgba(16,185,129,0.25); border-radius: 2px; }
      `}</style>
    </div>
  );
}
