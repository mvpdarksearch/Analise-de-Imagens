import React, { useCallback } from 'react';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  isLoading: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, isLoading }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageSelected(e.target.files[0]);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageSelected(e.dataTransfer.files[0]);
    }
  }, [onImageSelected]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <label
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`
          relative flex flex-col items-center justify-center w-full h-80 
          rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer
          overflow-hidden group
          ${isLoading 
            ? 'border-gray-600 bg-gray-800/30 opacity-50 cursor-not-allowed' 
            : 'border-slate-600 bg-slate-800/30 hover:bg-slate-800/50 hover:border-blue-400 hover:shadow-[0_0_25px_rgba(56,189,248,0.2)]'
          }
        `}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 space-y-4 text-center p-6">
          <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
          </div>
          <div>
            <p className="mb-2 text-lg font-semibold text-gray-300">
              Clique para fazer upload ou arraste
            </p>
            <p className="text-xs text-gray-500">
              Suporta: PNG, JPG, WEBP (Max 10MB)
            </p>
          </div>
        </div>
        <input 
          type="file" 
          className="hidden" 
          accept="image/*"
          onChange={handleFileChange}
          disabled={isLoading}
        />
      </label>
    </div>
  );
};

export default ImageUploader;