import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Circle, 
  Loader2, 
  Database, 
  Binary, 
  Scissors, 
  ScanLine,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { useAppContext } from '../store/AppContext';
import { useProcessing } from '../hooks/useProcessing';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

const StepIcon = ({ id, status }: { id: string, status: string }) => {
  if (status === 'completed') return <CheckCircle2 className="text-emerald-500" size={24} />;
  if (status === 'processing') return <Loader2 className="text-zinc-900 dark:text-zinc-100 animate-spin" size={24} />;
  
  switch (id) {
    case 'ocr': return <ScanLine className="text-zinc-400" size={24} />;
    case 'chunking': return <Scissors className="text-zinc-400" size={24} />;
    case 'embedding': return <Binary className="text-zinc-400" size={24} />;
    case 'vector-db': return <Database className="text-zinc-400" size={24} />;
    default: return <Circle className="text-zinc-400" size={24} />;
  }
};

export function Dashboard() {
  const { steps, chunks, currentFile } = useAppContext();
  useProcessing();

  const allCompleted = steps.every(s => s.status === 'completed');

  return (
    <div className="space-y-12 py-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Processing Pipeline</h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            {currentFile ? `Analyzing: ${currentFile.name}` : 'No file selected'}
          </p>
        </div>
        
        {allCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Link
              to="/chat"
              className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20"
            >
              Start Chatting <ArrowRight size={18} />
            </Link>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pipeline Steps */}
        <div className="lg:col-span-1 space-y-4">
          {steps.map((step, i) => (
            <div
              key={step.id}
              className={cn(
                "relative p-6 rounded-2xl border transition-all duration-300",
                step.status === 'processing' 
                  ? "border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-900/50 shadow-md" 
                  : step.status === 'completed'
                    ? "border-emerald-200 dark:border-emerald-900/30 bg-emerald-50/30 dark:bg-emerald-900/10"
                    : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/30 opacity-60"
              )}
            >
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <StepIcon id={step.id} status={step.status} />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{step.name}</h3>
                    <span className="text-xs font-mono text-zinc-500">{step.progress}%</span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {step.description}
                  </p>
                  
                  {step.status === 'processing' && (
                    <div className="mt-4 h-1 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-zinc-900 dark:bg-zinc-100"
                        initial={{ width: 0 }}
                        animate={{ width: `${step.progress}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  )}
                </div>
              </div>
              
              {i < steps.length - 1 && (
                <div className="absolute -bottom-4 left-9 w-0.5 h-4 bg-zinc-200 dark:bg-zinc-800" />
              )}
            </div>
          ))}
        </div>

        {/* Visualization Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/30 h-full min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Binary size={20} className="text-zinc-400" />
                Live Data Stream
              </h2>
              <div className="flex items-center gap-4 text-xs font-mono text-zinc-500">
                <span>Chunks: {chunks.length}</span>
                <span>Vectors: {chunks.length}</span>
              </div>
            </div>

            <div className="flex-1 relative overflow-hidden">
              <AnimatePresence>
                {chunks.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-4"
                  >
                    <div className="w-16 h-16 rounded-full border-4 border-zinc-100 dark:border-zinc-800 border-t-zinc-900 dark:border-t-zinc-100 animate-spin" />
                    <p className="text-zinc-500 dark:text-zinc-400 max-w-xs">
                      Waiting for OCR extraction to complete...
                    </p>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {chunks.map((chunk, i) => (
                      <motion.div
                        key={chunk.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-2 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                            CHUNK_ID: {chunk.id}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-400">
                            PAGE: {chunk.pageNumber} • CONF: {(chunk.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-2 italic">
                          "{chunk.text}"
                        </p>
                        <div className="pt-2 flex items-center gap-1">
                          {Array.from({ length: 20 }).map((_, j) => (
                            <motion.div
                              key={j}
                              initial={{ scaleY: 0.2 }}
                              animate={{ scaleY: [0.2, Math.random() + 0.2, 0.2] }}
                              transition={{ repeat: Infinity, duration: 1 + Math.random(), delay: Math.random() }}
                              className="w-1 h-3 bg-emerald-500/30 rounded-full"
                            />
                          ))}
                          <span className="ml-2 text-[10px] font-mono text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            VECTOR_EMBEDDING_ACTIVE
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
