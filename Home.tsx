import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BrainCircuit, FileText, Search, Sparkles, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Home() {
  return (
    <div className="space-y-12 py-8">
      {/* Hero Section */}
      <section className="text-center space-y-6 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-medium border border-zinc-200 dark:border-zinc-700">
            Hackathon Project 2026
          </span>
          <h1 className="mt-6 text-5xl font-bold tracking-tight sm:text-6xl bg-clip-text text-transparent bg-gradient-to-b from-zinc-900 to-zinc-500 dark:from-zinc-100 dark:to-zinc-500">
            Your Handwritten Notes, <br /> Now with AI Intelligence.
          </h1>
          <p className="mt-6 text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
            NoteMind AI uses advanced RAG (Retrieval Augmented Generation) to transform your messy handwritten PDF notes into a searchable, interactive knowledge base.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              to="/upload"
              className="px-6 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              Get Started <ArrowRight size={18} />
            </Link>
            <Link
              to="/architecture"
              className="px-6 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
            >
              How it works
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: FileText,
            title: "Advanced OCR",
            description: "State-of-the-art vision models extract text from even the most challenging handwriting."
          },
          {
            icon: BrainCircuit,
            title: "RAG Pipeline",
            description: "Intelligent chunking and vector embeddings ensure precise information retrieval."
          },
          {
            icon: Sparkles,
            title: "AI Assistant",
            description: "Chat with your notes as if you're talking to a tutor who knows your study material."
          }
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * (i + 1) }}
            className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-4">
              <feature.icon className="text-zinc-900 dark:text-zinc-100" size={24} />
            </div>
            <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </section>

      {/* Pipeline Preview */}
      <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30 p-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Zap size={200} />
        </div>
        <div className="relative z-10 space-y-8">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold mb-4">The NoteMind Pipeline</h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              We don't just read your notes. We understand them. Our pipeline processes your PDFs through multiple stages to build a high-fidelity vector database.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            {['PDF Upload', 'OCR Extraction', 'Text Chunking', 'Vector Embedding', 'Vector DB', 'AI Retrieval'].map((step, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="px-4 py-2 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm font-medium">
                  {step}
                </div>
                {i < 5 && <ArrowRight size={16} className="text-zinc-300" />}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
