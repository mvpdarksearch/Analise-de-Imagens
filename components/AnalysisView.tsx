import React, { useEffect, useState } from 'react';
import { AnalysisResult } from '../types';

interface AnalysisViewProps {
  result: AnalysisResult;
  onReset: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result, onReset }) => {
  const [animatedConfidence, setAnimatedConfidence] = useState(0);

  useEffect(() => {
    // Animate the score up to the result
    const duration = 1500;
    const steps = 60;
    const increment = result.confidence / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= result.confidence) {
        setAnimatedConfidence(result.confidence);
        clearInterval(timer);
      } else {
        setAnimatedConfidence(current);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [result.confidence]);

  const isHighProbabilityAi = result.isAi && result.confidence > 70;
  const isUncertain = result.confidence > 30 && result.confidence <= 70;
  
  let statusColor = "text-green-400";
  let statusBg = "bg-green-500/10 border-green-500/30";
  let barColor = "bg-green-500";
  
  if (isHighProbabilityAi) {
    statusColor = "text-purple-400";
    statusBg = "bg-purple-500/10 border-purple-500/30";
    barColor = "bg-purple-500";
  } else if (isUncertain) {
    statusColor = "text-yellow-400";
    statusBg = "bg-yellow-500/10 border-yellow-500/30";
    barColor = "bg-yellow-500";
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 animate-fade-in-up">
      
      {/* Score Card */}
      <div className={`p-8 rounded-3xl border ${statusBg} backdrop-blur-sm shadow-2xl relative overflow-hidden`}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          
          <div className="flex-1 text-center md:text-left space-y-2">
            <h2 className="text-gray-400 font-medium text-sm tracking-widest uppercase">Veredito da IA</h2>
            <h1 className={`text-4xl font-bold ${statusColor}`}>{result.verdict}</h1>
            <p className="text-gray-300 text-sm opacity-80 pt-2 leading-relaxed">{result.reasoning}</p>
          </div>

          <div className="relative w-32 h-32 flex-shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-gray-700 opacity-30"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={351.86}
                strokeDashoffset={351.86 - (351.86 * animatedConfidence) / 100}
                className={`${statusColor} transition-all duration-1000 ease-out`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-bold ${statusColor}`}>
                {Math.round(animatedConfidence)}%
              </span>
              <span className="text-[10px] uppercase text-gray-500 font-bold">Prob. IA</span>
            </div>
          </div>

        </div>
      </div>

      {/* Artifacts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Indicadores Detectados
          </h3>
          {result.indicators.length > 0 ? (
            <ul className="space-y-2">
              {result.indicators.map((indicator, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                  {indicator}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm italic">Nenhum artefato óbvio detectado.</p>
          )}
        </div>

        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">Confiabilidade</h3>
            <p className="text-sm text-gray-400 mb-4">
              Esta pontuação indica a certeza do modelo de que a imagem contém padrões típicos de síntese por IA.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-gray-400 uppercase">
              <span>Humano</span>
              <span>IA</span>
            </div>
            <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`h-full ${barColor} transition-all duration-1000`} 
                style={{ width: `${animatedConfidence}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="text-center pt-8">
        <button
          onClick={onReset}
          className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-full transition-all hover:scale-105 active:scale-95 shadow-lg shadow-slate-900/50"
        >
          Analisar Outra Imagem
        </button>
      </div>

    </div>
  );
};

export default AnalysisView;