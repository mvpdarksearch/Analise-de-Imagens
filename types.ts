export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface AnalysisResult {
  isAi: boolean;
  confidence: number;
  verdict: string;
  reasoning: string;
  indicators: string[];
}

export interface ImageState {
  file: File | null;
  previewUrl: string | null;
  base64: string | null;
}