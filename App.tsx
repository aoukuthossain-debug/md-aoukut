
import React, { useState, useCallback } from 'react';
import { 
  Plus, 
  Download, 
  History, 
  Settings, 
  Trash2, 
  Image as ImageIcon, 
  FileCode, 
  Loader2, 
  ArrowRight,
  Maximize2
} from 'lucide-react';
import { generateDesignImage, generateVectorData } from './services/geminiService';
import { GeneratedAsset } from './types';
import { generateDxf, downloadFile, parseSvgPathToPoints } from './utils/dxfExporter';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<GeneratedAsset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset | null>(null);
  const [activeTab, setActiveTab] = useState<'create' | 'gallery'>('create');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    try {
      // Parallel generation for speed
      const [imageUrl, svgData] = await Promise.all([
        generateDesignImage(prompt),
        generateVectorData(prompt)
      ]);

      const newAsset: GeneratedAsset = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        prompt,
        imageUrl,
        svgData,
        type: 'both'
      };

      setHistory(prev => [newAsset, ...prev]);
      setSelectedAsset(newAsset);
      setPrompt('');
      setActiveTab('gallery');
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Failed to generate design. Please try a different prompt.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadDxf = (asset: GeneratedAsset) => {
    if (!asset.svgData) return;
    const paths = parseSvgPathToPoints(asset.svgData);
    const dxfContent = generateDxf(paths);
    downloadFile(dxfContent, `vectorforge-${asset.id}.dxf`, 'application/dxf');
  };

  const handleDownloadPng = (asset: GeneratedAsset) => {
    if (!asset.imageUrl) return;
    const link = document.createElement('a');
    link.href = asset.imageUrl;
    link.download = `vectorforge-${asset.id}.png`;
    link.click();
  };

  const deleteAsset = (id: string) => {
    setHistory(prev => prev.filter(a => a.id !== id));
    if (selectedAsset?.id === id) setSelectedAsset(null);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
            <FileCode className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">VectorForge <span className="text-indigo-400">AI</span></h1>
        </div>
        
        <nav className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('create')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'create' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
          >
            Create
          </button>
          <button 
            onClick={() => setActiveTab('gallery')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'gallery' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
          >
            Gallery
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Creation Sidebar */}
        {activeTab === 'create' && (
          <div className="w-full md:w-[400px] border-r border-slate-800 bg-slate-900 flex flex-col p-6 animate-in slide-in-from-left duration-300">
            <h2 className="text-lg font-semibold mb-4">Design Generator</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Describe your pattern</label>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., A circular geometric mandala with floral patterns for laser cutting..."
                  className="w-full h-32 bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                />
              </div>

              <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 space-y-3">
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <div className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center">
                    <ImageIcon className="w-3 h-3 text-indigo-400" />
                  </div>
                  High-res PNG (2048x2048)
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <div className="w-5 h-5 rounded bg-emerald-500/20 flex items-center justify-center">
                    <FileCode className="w-3 h-3 text-emerald-400" />
                  </div>
                  Vector DXF (CNC/Laser ready)
                </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Forging Design...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Generate Assets
                  </>
                )}
              </button>
            </div>

            <div className="mt-auto pt-6 border-t border-slate-800">
              <p className="text-xs text-slate-500 text-center">
                Powered by Gemini Flash & Pro Models
              </p>
            </div>
          </div>
        )}

        {/* Workspace / Viewer */}
        <div className="flex-1 bg-slate-950 flex flex-col relative">
          {activeTab === 'create' && !selectedAsset && !isGenerating && (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-10">
              <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mb-6">
                <Maximize2 className="w-10 h-10 text-slate-700" />
              </div>
              <p className="text-lg font-medium text-slate-400">Ready to forge your next design</p>
              <p className="text-sm">Type a prompt to get started with images and vector files</p>
            </div>
          )}

          {isGenerating && (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-10 space-y-6">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-400 animate-pulse" />
              </div>
              <div className="text-center">
                <p className="text-xl font-semibold text-slate-200 mb-1">Forging Vector Paths</p>
                <p className="text-sm text-indigo-400 animate-pulse">Running advanced spatial reasoning...</p>
              </div>
            </div>
          )}

          {selectedAsset && !isGenerating && (
            <div className="flex-1 overflow-auto p-8 animate-in fade-in duration-500">
              <div className="max-w-6xl mx-auto space-y-8">
                {/* Visual Preview Header */}
                <div className="flex items-center justify-between bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-2xl">
                  <div>
                    <h2 className="text-xl font-bold text-white truncate max-w-md">{selectedAsset.prompt}</h2>
                    <p className="text-sm text-slate-500">Generated on {new Date(selectedAsset.timestamp).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleDownloadPng(selectedAsset)}
                      className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      PNG
                    </button>
                    <button 
                      onClick={() => handleDownloadDxf(selectedAsset)}
                      className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-emerald-600/20"
                    >
                      <FileCode className="w-4 h-4" />
                      Export DXF
                    </button>
                  </div>
                </div>

                {/* Grid Previews */}
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Raster Preview */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Image Preview</span>
                      <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded">Raster</span>
                    </div>
                    <div className="aspect-square bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 group relative">
                      <img 
                        src={selectedAsset.imageUrl} 
                        alt="Generated Preview" 
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/20 transition-all pointer-events-none" />
                    </div>
                  </div>

                  {/* Vector Preview */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Vector Preview</span>
                      <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">SVG Paths</span>
                    </div>
                    <div className="aspect-square bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 flex items-center justify-center p-4">
                      {selectedAsset.svgData ? (
                        <div 
                          className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:stroke-indigo-400 [&>svg]:fill-none [&>svg]:stroke-[2px]"
                          dangerouslySetInnerHTML={{ __html: selectedAsset.svgData }}
                        />
                      ) : (
                        <div className="text-slate-600 italic">No vector data available</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Gallery View */}
          {activeTab === 'gallery' && (
            <div className="flex-1 overflow-auto p-8 animate-in fade-in duration-300">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold">Your Forge Gallery</h2>
                  <p className="text-sm text-slate-500">{history.length} assets stored locally</p>
                </div>
                
                {history.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[50vh] text-slate-500">
                    <History className="w-16 h-16 mb-4 opacity-20" />
                    <p className="text-lg">No designs yet.</p>
                    <button 
                      onClick={() => setActiveTab('create')}
                      className="mt-4 text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      Create your first design
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {history.map((item) => (
                      <div 
                        key={item.id}
                        className={`group relative bg-slate-900 rounded-2xl border overflow-hidden transition-all hover:ring-2 hover:ring-indigo-500 ${selectedAsset?.id === item.id ? 'border-indigo-500 ring-2 ring-indigo-500' : 'border-slate-800'}`}
                      >
                        <div 
                          className="aspect-square cursor-pointer"
                          onClick={() => {
                            setSelectedAsset(item);
                            setActiveTab('create');
                          }}
                        >
                          <img src={item.imageUrl} alt={item.prompt} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                        </div>
                        <div className="p-4 bg-slate-900">
                          <p className="text-sm font-medium text-slate-200 truncate">{item.prompt}</p>
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleDownloadPng(item)}
                                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                                title="Download PNG"
                              >
                                <ImageIcon className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDownloadDxf(item)}
                                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                                title="Export DXF"
                              >
                                <FileCode className="w-4 h-4" />
                              </button>
                            </div>
                            <button 
                              onClick={() => deleteAsset(item.id)}
                              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Floating Action for Mobile Prompt */}
      {activeTab === 'gallery' && (
        <button 
          onClick={() => setActiveTab('create')}
          className="md:hidden fixed bottom-8 right-8 w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-600/40 z-50 active:scale-90 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};

export default App;
