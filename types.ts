export interface NoteChunk {
  id: string;
  text: string;
  pageNumber: number;
  confidence: number;
  embedding?: number[];
}

export interface ProcessingStep {
  id: string;
  name: string;
  status: 'idle' | 'processing' | 'completed' | 'error';
  progress: number;
  description: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: NoteChunk[];
  timestamp: number;
}

export interface AppState {
  isProcessing: boolean;
  currentFile: File | null;
  chunks: NoteChunk[];
  steps: ProcessingStep[];
  chatHistory: ChatMessage[];
}
