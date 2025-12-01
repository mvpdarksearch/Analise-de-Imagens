import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import AnalysisView from './components/AnalysisView';
import { analyzeImage } from './services/geminiService';
import { AnalysisResult, AnalysisStatus, ImageState } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [imageState, setImageState] = useState<ImageState>({
    file: null,
    previewUrl: null,
    base64: null,
  });
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageSelect = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("A imagem é muito grande. O limite é 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setImageState({
        file,
        previewUrl: URL.createObjectURL(file),
        base64,
      });
      setErrorMsg(null);
      startAnalysis(base64, file.type);
    };
    reader.onerror = () => {
      setErrorMsg("Falha ao ler o arquivo de imagem.");
    };
    reader.readAsDataURL(file);
  };

  const startAnalysis = async (base64: string, mimeType: string) => {
    setStatus(AnalysisStatus.ANALYZING);
    try {
      const data = await analyzeImage(base64, mimeType);
      setResult(data);
      setStatus(AnalysisStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      // Display specific error message if available
      const message = err.message || "Ocorreu um erro ao analisar a imagem.";
      setErrorMsg(message);
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const resetApp = () => {
    setStatus(AnalysisStatus.IDLE);
    setImageState({ file: null, previewUrl: null, base64: null });
    setResult(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen w-full bg-[#0f172a] text-slate-200 flex flex-col relative overflow-x-hidden selection:bg-blue-500/30">
      
      {/* Background Gradients */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12 flex-grow flex flex-col">
        
        {/* Header */}
        <header className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/50 border border-slate-700/50 text-xs font-medium text-blue-400 mb-4 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Powered by Gemini AI 2.5
          </div>
          <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-slate-400 tracking-tight">
            Detector de IA
          </h1>
          <p className="text-lg text-slate-400 max-w-xl mx-auto leading-relaxed">
            Descubra a verdade por trás de cada pixel. Envie uma imagem para detectar se ela foi criada por inteligência artificial.
          </p>
        </header>

        {/* Main Content */}
        <main className="flex-grow flex flex-col items-center justify-center w-full max-w-4xl mx-auto">
          
          {errorMsg && (
             <div className="w-full max-w-xl mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-200 text-center flex flex-col items-center justify-center gap-2 animate-fade-in">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span className="font-semibold">Erro na Análise</span>
                </div>
                <p className="text-sm opacity-90">{errorMsg}</p>
             </div>
          )}

          {status === AnalysisStatus.IDLE && (
            <div className="w-full animate-fade-in">
               <ImageUploader onImageSelected={handleImageSelect} isLoading={false} />
               
               {/* Demo Features */}
               <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div className="p-4 rounded-xl bg-slate-800/20 border border-slate-700/30">
                    <div className="text-blue-400 mb-2 font-bold">Análise de Textura</div>
                    <p className="text-xs text-slate-400">Detecta suavidade artificial e padrões de ruído incomuns.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/20 border border-slate-700/30">
                    <div className="text-purple-400 mb-2 font-bold">Verificação de Luz</div>
                    <p className="text-xs text-slate-400">Analisa consistência de sombras e reflexos físicos.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/20 border border-slate-700/30">
                    <div className="text-emerald-400 mb-2 font-bold">Detecção de Artefatos</div>
                    <p className="text-xs text-slate-400">Identifica falhas estruturais comuns em modelos gerativos.</p>
                  </div>
               </div>
            </div>
          )}

          {status === AnalysisStatus.ANALYZING && imageState.previewUrl && (
            <div className="flex flex-col items-center justify-center w-full space-y-8 animate-pulse">
               <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(56,189,248,0.3)] border border-blue-500/30">
                  <img src={imageState.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  <div className="scan-line"></div>
                  <div className="absolute inset-0 bg-blue-500/10 mix-blend-overlay"></div>
               </div>
               <div className="space-y-2 text-center">
                  <h3 className="text-2xl font-semibold text-white">Analisando Imagem...</h3>
                  <p className="text-slate-400 text-sm">Nossa IA está procurando por anomalias digitais.</p>
               </div>
            </div>
          )}

          {status === AnalysisStatus.SUCCESS && result && (
            <div className="flex flex-col lg:flex-row gap-8 w-full items-start">
               {/* Image Side */}
               <div className="w-full lg:w-1/3 flex justify-center">
                  <div className="relative w-full max-w-sm rounded-2xl overflow-hidden border border-slate-700 shadow-xl">
                    <img src={imageState.previewUrl!} alt="Analyzed" className="w-full h-auto" />
                    <div className="absolute bottom-0 left-0 w-full bg-slate-900/80 backdrop-blur-md p-3">
                      <p className="text-xs text-center text-gray-400">Imagem Original</p>
                    </div>
                  </div>
               </div>
               
               {/* Result Side */}
               <div className="w-full lg:w-2/3">
                  <AnalysisView result={result} onReset={resetApp} />
               </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;