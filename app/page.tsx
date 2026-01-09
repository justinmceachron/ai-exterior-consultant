"use client";

import { useState, useRef } from "react";
import { Upload, X, Home, PanelTop, AppWindow, Droplets, Sun, Sparkles } from "lucide-react";

const SERVICES = [
  { id: "roofing", label: "Roofing", icon: <Home className="w-6 h-6" /> },
  { id: "siding", label: "Siding", icon: <PanelTop className="w-6 h-6" /> },
  { id: "windows", label: "Windows", icon: <AppWindow className="w-6 h-6" /> },
  { id: "gutters", label: "Gutters", icon: <Droplets className="w-6 h-6" /> },
  { id: "skylights", label: "Skylights", icon: <Sun className="w-6 h-6" /> },
];

export default function HomeExteriorDesigner() {
  const [selectedService, setSelectedService] = useState("roofing");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setGeneratedImage(null);
      setError(null);
    }
  };

  const handleVisualize = async () => {
    if (!imageFile) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", imageFile);
    formData.append("service", selectedService);

    try {
      const response = await fetch("/api/design-exterior", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate design");
      setGeneratedImage(data.url); 
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    // BRAND BACKGROUND: Your Orange #e95805
    <main className="min-h-screen bg-[#e95805] flex flex-col items-center justify-center p-4 md:p-8">
      
      {/* WHITE CARD: Creating a clean workspace that floats on the orange */}
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden text-slate-800">
        
        {/* Header Section */}
        <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="bg-[#e95805] text-white p-2 rounded-lg">
               <Sparkles size={24} />
             </div>
             <div>
               <h1 className="text-2xl font-bold tracking-tight text-slate-900">Exterior Design Studio</h1>
               <p className="text-sm text-slate-500 font-medium">Powered by AI • Instant Visualization</p>
             </div>
          </div>
        </div>

        <div className="p-6 md:p-12">
          
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3 text-slate-900">What project are we starting?</h2>
            <p className="text-slate-500">Select a service below to visualize the upgrade on your home.</p>
          </div>

          {/* Service Buttons - Styled for High Contrast */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
            {SERVICES.map((service) => (
              <button
                key={service.id}
                onClick={() => setSelectedService(service.id)}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 ${
                  selectedService === service.id
                    ? "border-[#e95805] bg-orange-50 text-[#e95805] shadow-lg scale-105"
                    : "border-slate-100 bg-white text-slate-400 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="mb-2">{service.icon}</div>
                <span className="font-semibold text-sm">{service.label}</span>
              </button>
            ))}
          </div>

          {/* Image Upload Area */}
          <div className="relative w-full max-w-3xl mx-auto aspect-video rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden group hover:border-[#e95805]/50 transition-colors">
            
            {generatedImage ? (
               <div className="relative w-full h-full">
                 <img src={generatedImage} alt="AI Design" className="w-full h-full object-cover" />
                 {/* Badge */}
                 <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-6 py-2 rounded-full shadow-xl flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                   <span className="font-bold text-slate-800 text-sm">After Renovation</span>
                 </div>
                 <button 
                    onClick={() => setGeneratedImage(null)}
                    className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform text-slate-600"
                 >
                   <X size={20} />
                 </button>
               </div>
            ) : previewUrl ? (
              <div className="relative w-full h-full">
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                {loading && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                    <div className="w-16 h-16 border-4 border-[#e95805] border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-[#e95805] font-bold text-lg animate-pulse">Analyzing Architecture...</p>
                  </div>
                )}
                <button 
                  onClick={() => { setPreviewUrl(null); setImageFile(null); }}
                  className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-lg hover:bg-slate-100 text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
              >
                <div className="bg-white p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                  <Upload className="w-8 h-8 text-[#e95805]" />
                </div>
                <p className="text-xl font-bold text-slate-700">Click to upload photo</p>
                <p className="text-sm text-slate-400 mt-2">or drag and drop your home image here</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          </div>

          {/* Action Area */}
          <div className="mt-8 flex flex-col items-center">
             {error && (
                <div className="mb-4 bg-red-50 text-red-600 px-4 py-2 rounded-lg border border-red-100 text-sm font-medium">
                  {error}
                </div>
             )}

            {!generatedImage && previewUrl && !loading && (
              <button 
                onClick={handleVisualize}
                className="bg-[#e95805] hover:bg-[#d14f04] text-white text-lg font-bold py-4 px-12 rounded-full shadow-xl shadow-orange-500/30 transition-all transform hover:-translate-y-1 hover:shadow-2xl flex items-center gap-2"
              >
                <Sparkles size={20} />
                Generate {SERVICES.find(s => s.id === selectedService)?.label} Design
              </button>
            )}
            
            <p className="text-xs text-slate-400 mt-6 max-w-md text-center">
              *AI generation analyzes the structure of your home to apply realistic materials. 
              Results are for visualization purposes only.
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}