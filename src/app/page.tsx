export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 sm:p-12 md:p-24 bg-zinc-950 text-zinc-100">
      <div className="max-w-3xl w-full">
        <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-zinc-500 mb-6">
          25days25 · Day 2 · Tier 4 Dev Utility · Group A
        </p>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 tracking-tight">
          Local RAG Knowledge Base
        </h1>

        <p className="text-lg sm:text-xl text-zinc-300 mb-12 leading-relaxed">
          Secure, offline AI chat interface for analyzing massive amounts of private PDF data.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5">
            <p className="text-zinc-500 uppercase tracking-wide text-[10px] mb-2">
              Audience
            </p>
            <p className="text-zinc-200">Lawyers</p>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5">
            <p className="text-zinc-500 uppercase tracking-wide text-[10px] mb-2">
              Pricing
            </p>
            <p className="text-zinc-200">$300 to $800</p>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5">
            <p className="text-zinc-500 uppercase tracking-wide text-[10px] mb-2">
              Stack
            </p>
            <p className="text-zinc-200">Ollama, LangChain, Next.js, ChromaDB, TypeScript</p>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5">
            <p className="text-zinc-500 uppercase tracking-wide text-[10px] mb-2">
              Status
            </p>
            <p className="text-zinc-200">Not Started</p>
          </div>
        </div>

        <p className="text-xs text-zinc-600 mt-12">
          Scaffolded 2026-05-03. Replace this page with the actual product.
        </p>
      </div>
    </main>
  );
}
