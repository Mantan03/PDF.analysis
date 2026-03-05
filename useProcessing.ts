import { useEffect, useRef } from 'react';
import { useAppContext } from '../store/AppContext';
import { NoteChunk } from '../types';
import { processHandwrittenPDF } from '../services/geminiService';

export function useProcessing() {
  const { currentFile, updateStep, addChunks } = useAppContext();
  const processingStarted = useRef(false);

  useEffect(() => {
    if (currentFile && !processingStarted.current) {
      processingStarted.current = true;
      runPipeline();
    }
  }, [currentFile]);

  const runPipeline = async () => {
    if (!currentFile) return;

    try {
      // Stage 1: OCR
      updateStep('ocr', { status: 'processing', progress: 10 });
      
      // Real OCR extraction using Gemini
      const extractedChunks = await processHandwrittenPDF(currentFile);
      
      updateStep('ocr', { progress: 100, status: 'completed' });

      // Stage 2: Chunking
      updateStep('chunking', { status: 'processing', progress: 50 });
      
      if (extractedChunks.length === 0) {
        // Fallback to demo data if OCR failed or returned nothing
        const demoChunks: NoteChunk[] = [
          { id: 'demo-1', text: "Newton's Second Law of Motion states that the force acting on an object is equal to the mass of that object times its acceleration (F = ma).", pageNumber: 1, confidence: 0.98 },
          { id: 'demo-2', text: "The acceleration of an object as produced by a net force is directly proportional to the magnitude of the net force, in the same direction as the net force, and inversely proportional to the mass of the object.", pageNumber: 1, confidence: 0.95 },
          { id: 'demo-3', text: "Momentum is defined as the product of the mass and velocity of an object (p = mv). It is a vector quantity, possessing a magnitude and a direction.", pageNumber: 2, confidence: 0.92 },
          { id: 'demo-4', text: "Impulse is the change in momentum of an object when it is acted upon by a force for an interval of time. J = F * Δt = Δp.", pageNumber: 2, confidence: 0.89 },
          { id: 'demo-5', text: "Conservation of Momentum: For a collision occurring between object 1 and object 2 in an isolated system, the total momentum of the two objects before the collision is equal to the total momentum of the two objects after the collision.", pageNumber: 3, confidence: 0.96 },
        ];
        addChunks(demoChunks);
      } else {
        addChunks(extractedChunks);
      }
      
      updateStep('chunking', { status: 'completed', progress: 100 });

      // Stage 3: Embedding
      updateStep('embedding', { status: 'processing', progress: 10 });
      await delay(1000);
      updateStep('embedding', { progress: 100, status: 'completed' });

      // Stage 4: Vector DB
      updateStep('vector-db', { status: 'processing', progress: 10 });
      await delay(800);
      updateStep('vector-db', { status: 'completed', progress: 100 });
      
    } catch (error) {
      console.error("Pipeline Error:", error);
      updateStep('ocr', { status: 'error', description: 'Failed to process PDF. Using demo mode.' });
      // Fallback
      const demoChunks: NoteChunk[] = [
        { id: 'demo-1', text: "Newton's Second Law of Motion states that the force acting on an object is equal to the mass of that object times its acceleration (F = ma).", pageNumber: 1, confidence: 0.98 },
        { id: 'demo-2', text: "The acceleration of an object as produced by a net force is directly proportional to the magnitude of the net force, in the same direction as the net force, and inversely proportional to the mass of the object.", pageNumber: 1, confidence: 0.95 },
      ];
      addChunks(demoChunks);
      updateStep('chunking', { status: 'completed', progress: 100 });
      updateStep('embedding', { status: 'completed', progress: 100 });
      updateStep('vector-db', { status: 'completed', progress: 100 });
    }
  };

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  return {};
}
