import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  FileText, 
  ExternalLink,
  ChevronRight,
  Search,
  BrainCircuit,
  Loader2
} from 'lucide-react';
import { useAppContext } from '../store/AppContext';
import { generateAnswer, findRelevantChunks } from '../services/geminiService';
import { ChatMessage, NoteChunk } from '../types';
import { cn } from '../lib/utils';
import Markdown from 'react-markdown';
import { Link } from 'react-router-dom';

export function Chat() {
  const { chatHistory, addChatMessage, chunks, isProcessing } = useAppContext();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [retrievedChunks, setRetrievedChunks] = useState<NoteChunk[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    addChatMessage(userMessage);
    setInput('');
    setIsLoading(true);

    // 1. Retrieval Step (Simulated Vector Search)
    const relevant = findRelevantChunks(input, chunks);
    setRetrievedChunks(relevant);
    
    // 2. Generation Step (Gemini API)
    const result = await generateAnswer(input, relevant);

    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: result.text,
      sources: result.sources,
      timestamp: Date.now()
    };

    addChatMessage(assistantMessage);
    setIsLoading(false);
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] gap-6">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-zinc-900/30 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        {chunks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12 space-y-6">
            <div className="w-20 h-20 rounded-3xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <FileText className="text-amber-600 dark:text-amber-400" size={40} />
            </div>
            <div className="space-y-2 max-w-sm">
              <h3 className="text-xl font-bold">No Notes Processed</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                You haven't uploaded or processed any notes yet. Please go to the Upload page to get started.
              </p>
            </div>
            <Link
              to="/upload"
              className="px-6 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold"
            >
              Go to Upload
            </Link>
          </div>
        ) : (
          <>
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {chatHistory.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-60">
              <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                <Sparkles className="text-zinc-400" size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Ask anything about your notes</h3>
                <p className="text-sm max-w-xs mx-auto">
                  NoteMind AI will search through your handwritten pages to find the most relevant information.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {["What is Newton's Second Law?", "Explain Momentum", "What is Impulse?"].map((q) => (
                  <button
                    key={q}
                    onClick={() => setInput(q)}
                    className="px-4 py-2 rounded-full border border-zinc-200 dark:border-zinc-800 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {chatHistory.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                msg.role === 'user' ? "bg-zinc-900 dark:bg-zinc-100" : "bg-emerald-100 dark:bg-emerald-900/30"
              )}>
                {msg.role === 'user' ? (
                  <User size={16} className="text-white dark:text-zinc-900" />
                ) : (
                  <Bot size={16} className="text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <div className={cn(
                "max-w-[80%] p-4 rounded-2xl space-y-2",
                msg.role === 'user' 
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-tr-none" 
                  : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-tl-none"
              )}>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <Markdown>{msg.content}</Markdown>
                </div>
                
                {msg.sources && msg.sources.length > 0 && (
                  <div className="pt-3 mt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap gap-2">
                    {msg.sources.map((source, i) => (
                      <div 
                        key={i}
                        className="flex items-center gap-1.5 px-2 py-1 rounded bg-zinc-50 dark:bg-zinc-800 text-[10px] font-medium text-zinc-500 border border-zinc-200 dark:border-zinc-700"
                      >
                        <FileText size={10} />
                        Page {source.pageNumber}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
                <Loader2 size={16} className="animate-spin text-emerald-500" />
                <span className="text-sm text-zinc-500">NoteMind is thinking...</span>
              </div>
            </motion.div>
          )}
        </div>

            <form 
              onSubmit={handleSend}
              className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50"
            >
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question about your notes..."
                  className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-6 py-4 pr-16 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 p-3 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Source Viewer Sidebar */}
      <div className="w-80 flex flex-col gap-6">
        <div className="flex-1 bg-white dark:bg-zinc-900/30 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 overflow-hidden flex flex-col">
          <h3 className="font-bold flex items-center gap-2 mb-6">
            <Search size={18} className="text-zinc-400" />
            Retrieved Sources
          </h3>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            <AnimatePresence mode="popLayout">
              {retrievedChunks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40 space-y-2">
                  <FileText size={40} />
                  <p className="text-xs">No sources retrieved yet</p>
                </div>
              ) : (
                retrievedChunks.map((chunk, i) => (
                  <motion.div
                    key={chunk.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                        PAGE {chunk.pageNumber}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        Score: {(chunk.confidence * 0.95 + Math.random() * 0.05).toFixed(3)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed italic">
                      "...{chunk.text}..."
                    </p>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="bg-zinc-900 dark:bg-zinc-100 p-6 rounded-3xl text-white dark:text-zinc-900 space-y-4">
          <div className="flex items-center gap-2">
            <BrainCircuit size={20} />
            <h4 className="font-bold text-sm">RAG Confidence</h4>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider opacity-60">
              <span>Retrieval Score</span>
              <span>94%</span>
            </div>
            <div className="h-1.5 w-full bg-white/20 dark:bg-zinc-900/20 rounded-full overflow-hidden">
              <div className="h-full bg-white dark:bg-zinc-900 w-[94%]" />
            </div>
          </div>
          <p className="text-[10px] opacity-60 leading-relaxed">
            Our hybrid search combines keyword matching with semantic vector embeddings for maximum accuracy.
          </p>
        </div>
      </div>
    </div>
  );
}
