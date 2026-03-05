import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'motion/react';
import { Upload as UploadIcon, FileText, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAppContext } from '../store/AppContext';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

export function Upload() {
  const { setFile, currentFile, isProcessing } = useAppContext();
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, [setFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    disabled: isProcessing,
    multiple: false
  });

  const handleStartProcessing = () => {
    navigate('/dashboard');
  };

  return (
    <div className="space-y-8 py-8">
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Upload Your Handwritten Notes</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Drag and drop your PDF file here. We'll extract the text, chunk it, and prepare it for AI analysis.
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        <div
          {...getRootProps()}
          className={cn(
            "relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 p-12 flex flex-col items-center justify-center gap-6",
            isDragActive 
              ? "border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-900/50" 
              : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 bg-white dark:bg-zinc-900/30",
            currentFile && "border-emerald-500/50 bg-emerald-50/10 dark:bg-emerald-900/5"
          )}
        >
          <input {...getInputProps()} />
          
          <div className={cn(
            "w-20 h-20 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110",
            currentFile ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-zinc-100 dark:bg-zinc-800"
          )}>
            {currentFile ? (
              <CheckCircle2 className="text-emerald-600 dark:text-emerald-400" size={40} />
            ) : (
              <UploadIcon className="text-zinc-400 dark:text-zinc-500" size={40} />
            )}
          </div>

          <div className="text-center space-y-2">
            <p className="text-lg font-semibold">
              {currentFile ? currentFile.name : (isDragActive ? "Drop it here!" : "Click or drag PDF to upload")}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {currentFile ? `${(currentFile.size / 1024 / 1024).toFixed(2)} MB` : "Handwritten notes in PDF format (max 20MB)"}
            </p>
          </div>

          {currentFile && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg"
            >
              <CheckCircle2 size={18} />
            </motion.div>
          )}
        </div>

        {currentFile && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex justify-center"
          >
            <button
              onClick={handleStartProcessing}
              className="px-8 py-4 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold flex items-center gap-3 hover:opacity-90 transition-opacity shadow-xl"
            >
              Start Processing Pipeline <ArrowRight size={20} />
            </button>
          </motion.div>
        )}
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
        <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/30 space-y-4">
          <div className="flex items-center gap-3 text-zinc-900 dark:text-zinc-100">
            <FileText size={20} />
            <h3 className="font-bold">Supported Formats</h3>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Currently, we only support PDF files. For best results, ensure your handwritten notes are scanned clearly with good lighting.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/30 space-y-4">
          <div className="flex items-center gap-3 text-zinc-900 dark:text-zinc-100">
            <AlertCircle size={20} />
            <h3 className="font-bold">Privacy & Security</h3>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Your notes are processed locally and only sent to the AI for analysis. We don't store your personal data on our servers.
          </p>
        </div>
      </div>
    </div>
  );
}
