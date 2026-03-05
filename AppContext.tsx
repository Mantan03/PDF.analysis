import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AppState, NoteChunk, ProcessingStep, ChatMessage } from '../types';

interface AppContextType extends AppState {
  setFile: (file: File) => void;
  updateStep: (id: string, updates: Partial<ProcessingStep>) => void;
  addChunks: (chunks: NoteChunk[]) => void;
  addChatMessage: (message: ChatMessage) => void;
  reset: () => void;
}

const initialSteps: ProcessingStep[] = [
  { id: 'ocr', name: 'OCR Extraction', status: 'idle', progress: 0, description: 'Extracting handwritten text from PDF pages...' },
  { id: 'chunking', name: 'Text Chunking', status: 'idle', progress: 0, description: 'Splitting text into meaningful segments...' },
  { id: 'embedding', name: 'Vector Embedding', status: 'idle', progress: 0, description: 'Converting text into mathematical vectors...' },
  { id: 'vector-db', name: 'Vector DB Storage', status: 'idle', progress: 0, description: 'Indexing embeddings for fast retrieval...' },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [file, setFileState] = useState<File | null>(null);
  const [chunks, setChunks] = useState<NoteChunk[]>([]);
  const [steps, setSteps] = useState<ProcessingStep[]>(initialSteps);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const setFile = (newFile: File) => {
    setFileState(newFile);
    setIsProcessing(true);
    setSteps(initialSteps);
    setChunks([]);
  };

  const updateStep = (id: string, updates: Partial<ProcessingStep>) => {
    setSteps(prev => prev.map(step => step.id === id ? { ...step, ...updates } : step));
  };

  const addChunks = (newChunks: NoteChunk[]) => {
    setChunks(prev => [...prev, ...newChunks]);
  };

  const addChatMessage = (message: ChatMessage) => {
    setChatHistory(prev => [...prev, message]);
  };

  const reset = () => {
    setFileState(null);
    setChunks([]);
    setSteps(initialSteps);
    setChatHistory([]);
    setIsProcessing(false);
  };

  return (
    <AppContext.Provider value={{
      currentFile: file,
      chunks,
      steps,
      chatHistory,
      isProcessing,
      setFile,
      updateStep,
      addChunks,
      addChatMessage,
      reset
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
