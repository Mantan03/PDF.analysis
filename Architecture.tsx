import React from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  ScanLine, 
  Scissors, 
  Binary, 
  Database, 
  Search, 
  Cpu, 
  MessageSquare,
  ArrowRight,
  Info
} from 'lucide-react';

const ArchitectureStep = ({ 
  icon: Icon, 
  title, 
  description, 
  delay = 0 
}: { 
  icon: React.ElementType, 
  title: string, 
  description: string, 
  delay?: number 
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    className="relative group"
  >
    <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all hover:shadow-xl">
      <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
        <Icon className="text-zinc-900 dark:text-zinc-100" size={24} />
      </div>
      <h3 className="font-bold mb-2">{title}</h3>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
        {description}
      </p>
    </div>
  </motion.div>
);

export function Architecture() {
  const steps = [
    {
      icon: FileText,
      title: "1. PDF Input",
      description: "User uploads handwritten notes in PDF format. The system handles multi-page documents."
    },
    {
      icon: ScanLine,
      title: "2. Vision OCR",
      description: "Advanced vision models process each page to extract text, preserving layout and context."
    },
    {
      icon: Scissors,
      title: "3. Semantic Chunking",
      description: "Text is split into overlapping chunks to ensure context isn't lost at boundaries."
    },
    {
      icon: Binary,
      title: "4. Vector Embedding",
      description: "Each chunk is converted into a high-dimensional vector using an embedding model."
    },
    {
      icon: Database,
      title: "5. Vector DB Storage",
      description: "Embeddings are stored in a vector database (like Chroma or Pinecone) for fast retrieval."
    },
    {
      icon: Search,
      title: "6. Semantic Retrieval",
      description: "User questions are embedded and used to find the most similar chunks in the database."
    },
    {
      icon: Cpu,
      title: "7. LLM Reasoning",
      description: "The retrieved chunks + user question are sent to the LLM (Gemini) for final answer generation."
    },
    {
      icon: MessageSquare,
      title: "8. AI Response",
      description: "The system provides a grounded answer with citations back to the original note pages."
    }
  ];

  return (
    <div className="space-y-12 py-8">
      <div className="max-w-2xl space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">System Architecture</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          NoteMind AI implements a state-of-the-art Retrieval Augmented Generation (RAG) pipeline specifically optimized for handwritten content.
        </p>
      </div>

      <div className="relative">
        {/* Connection Lines (Desktop only) */}
        <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-zinc-100 dark:bg-zinc-800 -translate-y-1/2 z-0" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
          {steps.map((step, i) => (
            <ArchitectureStep 
              key={i} 
              icon={step.icon}
              title={step.title}
              description={step.description}
              delay={i * 0.1} 
            />
          ))}
        </div>
      </div>

      <div className="p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30 space-y-6">
        <div className="flex items-center gap-3">
          <Info className="text-zinc-400" />
          <h2 className="text-xl font-bold">Why RAG for Handwriting?</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h4 className="font-bold text-sm uppercase tracking-wider text-zinc-400">The Challenge</h4>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Handwritten notes are often non-linear, messy, and contain diagrams. Standard OCR often fails to capture the semantic structure, leading to poor search results.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="font-bold text-sm uppercase tracking-wider text-zinc-400">Our Solution</h4>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              By using Vision-based OCR and semantic chunking, we preserve the relationship between concepts. Vector embeddings then allow us to find answers even when the user uses different terminology than what's in the notes.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-medium border border-zinc-200 dark:border-zinc-700">
          <Cpu size={14} />
          Powered by Gemini 3.1 Pro & Vector Search
        </div>
      </div>
    </div>
  );
}
