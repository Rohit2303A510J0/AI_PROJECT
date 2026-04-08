import React, { useState, useEffect, useRef } from 'react'
import { FileText, Share2, Download, Loader2, GitBranch, Layout, Maximize2, X, PieChart, Info, Folder, AlertCircle, FileCode, Layers, Zap, ShieldAlert, Copy, MessageSquare, Package, Trash2, HeartPulse, Activity, GitCommit, Terminal, FileCheck, Code, Box, BookOpen, Microscope, Sparkles, CheckCircle2, Construction, Network, Target, ShieldCheck, Cpu } from 'lucide-react'
import mermaid from 'mermaid'

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  flowchart: {
    useMaxWidth: false,
    htmlLabels: true,
    curve: 'basis',
    padding: 100
  }
})

const Mermaid = ({ chart, id }) => {
  const [svg, setSvg] = useState('')
  const [error, setError] = useState(false)
  const containerRef = useRef(null)
  const contentRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [scale, setScale] = useState(1)

  useEffect(() => {
    if (chart) {
      setError(false)
      const renderChart = async () => {
        try {
          const uniqueId = `mermaid-${id.replace(/[^a-zA-Z0-9]/g, '_')}`
          const { svg } = await mermaid.render(uniqueId, chart)
          setSvg(svg)
          setScale(1)
          setOffset({ x: 0, y: 0 })
          setTimeout(() => {
            if (containerRef.current && contentRef.current) {
              const container = containerRef.current.getBoundingClientRect()
              const content = contentRef.current.getBoundingClientRect()
              const x = (container.width - content.width) / 2
              const y = (container.height - content.height) / 2
              setOffset({ x, y })
            }
          }, 50)
        } catch (e) {
          console.error('Mermaid render error:', e)
          setError(true)
        }
      }
      renderChart()
    }
  }, [chart, id])

  const handleMouseDown = (e) => {
    setIsDragging(true)
    setStartPos({ x: e.clientX - offset.x, y: e.clientY - offset.y })
  }

  const handleMouseMove = (e) => {
    if (!isDragging) return
    setOffset({ x: e.clientX - startPos.x, y: e.clientY - startPos.y })
  }

  const handleMouseUp = () => setIsDragging(false)

  const handleWheel = (e) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = Math.min(Math.max(scale * delta, 0.1), 5)
    setScale(newScale)
  }

  if (error) return (
    <div className="flex flex-col items-center justify-center p-8 text-zinc-600 bg-zinc-900/20 rounded-2xl border border-dashed border-zinc-800">
      <div className="text-sm italic">Failed to render diagram</div>
    </div>
  )

  return (
    <div 
      className={`relative w-full h-[600px] bg-zinc-950/30 rounded-[3rem] overflow-hidden border border-zinc-800/50 cursor-grab active:cursor-grabbing select-none`}
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <div className="absolute top-6 left-6 flex items-center gap-3 z-10">
        <div className="px-4 py-2 bg-zinc-900/50 rounded-full border border-zinc-800 text-[10px] font-bold text-zinc-500 uppercase tracking-widest backdrop-blur-md pointer-events-none">
          Drag to explore • Scroll to zoom
        </div>
        <div className="flex items-center gap-2 bg-zinc-900/50 p-1.5 rounded-full border border-zinc-800 backdrop-blur-md">
          <button onClick={() => setScale(Math.max(scale - 0.1, 0.1))} className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-zinc-800 text-zinc-400 transition-colors">-</button>
          <input type="range" min="0.1" max="5" step="0.1" value={scale} onChange={(e) => setScale(parseFloat(e.target.value))} className="w-24 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
          <button onClick={() => setScale(Math.min(scale + 0.1, 5))} className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-zinc-800 text-zinc-400 transition-colors">+</button>
        </div>
        <div className="px-3 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-[10px] font-bold text-emerald-500 uppercase tracking-widest backdrop-blur-md">{Math.round(scale * 100)}%</div>
      </div>
      <div ref={contentRef} className="absolute transition-transform duration-75 ease-out will-change-transform origin-top-left" style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }} dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  )
}

function DocView({ folderPath, flatList, config }) {
  const [diagrams, setDiagrams] = useState({ dependency: '', architecture: '' })
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [analysisStatus, setAnalysisStatus] = useState('')
  const [error, setError] = useState('')
  const [langData, setLangData] = useState([])
  const [projectMetrics, setProjectMetrics] = useState({ avgFileSize: 0, totalLines: 0, complexity: 'Moderate' })
  const [advancedMetrics, setAdvancedMetrics] = useState(null)

  const MetricItem = ({ icon: Icon, label, value, color = 'emerald' }) => (
    <div className="bg-zinc-950/30 p-4 rounded-2xl border border-zinc-800/30 flex items-center gap-4 group">
      <div className={`p-2 bg-${color}-500/10 rounded-lg text-${color}-500 group-hover:scale-110 transition-transform`}><Icon size={16} /></div>
      <div>
        <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{label}</div>
        <div className="text-sm font-black text-white">{value}</div>
      </div>
    </div>
  )

  const HealthBar = ({ label, value, color = 'emerald' }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center px-1">
        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{label}</span>
        <span className="text-[10px] font-black text-white">{Math.round(value)}%</span>
      </div>
      <div className="h-1.5 bg-zinc-950 rounded-full border border-zinc-800/50 overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ${value > 80 ? 'bg-emerald-500' : (value > 50 ? 'bg-blue-500' : 'bg-red-500')}`} 
          style={{ width: `${value}%` }} 
        />
      </div>
    </div>
  )

  useEffect(() => { setDiagrams({ dependency: '', architecture: '' }) }, [folderPath])

  useEffect(() => {
    if (flatList.length > 0) {
      const counts = {}
      let totalSize = 0
      flatList.forEach(file => {
        const ext = (file.path || '').split('.').pop().toLowerCase()
        const map = {
            'js': 'JavaScript', 'jsx': 'JavaScript', 'ts': 'TypeScript', 'tsx': 'TypeScript',
            'py': 'Python', 'go': 'Go', 'rs': 'Rust', 'c': 'C', 'cpp': 'C++', 'h': 'C/C++ Header',
            'java': 'Java', 'rb': 'Ruby', 'php': 'PHP', 'cs': 'C#', 'html': 'HTML', 'css': 'CSS',
            'scss': 'SCSS', 'sql': 'SQL', 'sh': 'Shell', 'yaml': 'YAML', 'yml': 'YAML',
            'json': 'JSON', 'md': 'Markdown', 'xml': 'XML', 'kt': 'Kotlin', 'swift': 'Swift',
            'lua': 'Lua', 'r': 'R', 'dart': 'Dart', 'pl': 'Perl'
        }
        const lang = map[ext] || (ext ? ext.toUpperCase() : 'Unknown')
        counts[lang] = (counts[lang] || 0) + 1; totalSize += (file.size || 0)
      })
      setLangData(Object.entries(counts).map(([name, count]) => ({ name, count, percent: Math.round((count / flatList.length) * 100) })).filter(l => l.percent > 0).sort((a, b) => b.count - a.count))
      setProjectMetrics(prev => ({ ...prev, avgFileSize: Math.round(totalSize / flatList.length / 1024) }))
    }
  }, [flatList])

  const generateDocs = async () => {
    if (!folderPath || flatList.length === 0) return
    setLoading(true); setProgress(0); setAnalysisStatus('Running Universal Index Analysis...'); setError('')
    try {
      const [diagResult, metricsResult] = await Promise.all([
        window.electron.generateDiagram({ folderPath, files: flatList }),
        window.electron.getMetrics({ folderPath, files: flatList })
      ])
      setDiagrams(diagResult)
      setAdvancedMetrics(metricsResult)
      setProjectMetrics(prev => ({ ...prev, totalLines: metricsResult.basicStats.totalLoC }))
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  const renderPieChart = () => {
    let currentPercent = 0
    const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#71717a']
    const gradients = langData.map((lang, i) => {
      const start = currentPercent; currentPercent += lang.percent
      return `${colors[i % colors.length]} ${start}% ${currentPercent}%`
    }).join(', ')
    return (
      <div className="flex flex-col items-center gap-8">
        <div className="relative w-48 h-48 rounded-full shadow-[0_0_40px_rgba(16,185,129,0.2)] border-8 border-zinc-900/50 group transition-transform duration-700 hover:rotate-12" style={{ background: `conic-gradient(${gradients})` }}>
          <div className="absolute inset-6 bg-zinc-950 rounded-full flex flex-col items-center justify-center border border-zinc-800 shadow-inner group-hover:scale-95 transition-transform duration-500">
             <span className="text-2xl font-black text-white">{flatList.length}</span>
             <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Files</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 w-full">
          {langData.map((lang, i) => (
            <div key={lang.name} className="flex items-center justify-between group">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: colors[i % colors.length] }} />
                <span className="text-xs font-bold text-zinc-400 group-hover:text-zinc-200 transition-colors">{lang.name}</span>
              </div>
              <span className="text-xs font-black text-emerald-500/80">{lang.percent}%</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-zinc-950 p-8 overflow-y-auto custom-scrollbar relative selection:bg-emerald-500/30">
      <div className="flex items-center justify-between mb-12 animate-in slide-in-from-bottom-2 duration-700">
        <div>
          <h2 className="text-5xl font-black text-white flex items-center gap-5 tracking-tighter">
            <div className="p-4 bg-emerald-500 rounded-[2rem] shadow-[0_0_40px_rgba(16,185,129,0.3)] -rotate-2"><Layers className="text-zinc-950" size={32} /></div>
            Universal Health Index
          </h2>
          <p className="text-zinc-500 mt-4 font-medium text-xl tracking-tight">Standardized multidimensional project assessment.</p>
        </div>
        {!loading ? (
          <button onClick={generateDocs} disabled={loading || !folderPath} className="flex items-center gap-3 px-10 py-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[2rem] font-black transition-all shadow-2xl shadow-emerald-900/30 disabled:opacity-50 active:scale-95 group relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <Zap className="group-hover:scale-125 transition-transform relative z-10" size={24} />
            <span className="relative z-10 text-lg uppercase tracking-widest">Compute Health Index</span>
          </button>
        ) : (
          <div className="flex flex-col items-end gap-3 min-w-[300px]">
             <div className="flex items-center gap-4">
                <span className="text-xs font-black text-emerald-500 uppercase tracking-[0.2em] animate-pulse">Analyzing Codebase...</span>
                <Loader2 className="animate-spin text-emerald-500" size={20} />
             </div>
          </div>
        )}
      </div>

      {folderPath && (
        <div className="space-y-12 pb-16">
          {advancedMetrics && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              {/* Score Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-2 bg-zinc-900/30 border border-zinc-800/50 rounded-[3.5rem] p-10 backdrop-blur-3xl shadow-2xl">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20"><Target className="text-emerald-500" size={24} /></div>
                      <div>
                          <h3 className="text-lg font-black text-white uppercase tracking-[0.2em]">Overall Health</h3>
                          <p className="text-xs font-bold text-zinc-500 mt-1 uppercase tracking-widest">Status: {advancedMetrics.healthStatus.label}</p>
                      </div>
                    </div>
                    <div className="text-7xl font-black text-emerald-500 tracking-tighter tabular-nums">{advancedMetrics.healthStatus.score}%</div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-10 gap-y-6">
                    <HealthBar label="Code Quality" value={100 - advancedMetrics.codeQuality.duplicateCode - (advancedMetrics.codeQuality.avgComplexity > 15 ? 20 : 0)} />
                    <HealthBar label="Structure" value={advancedMetrics.structure.orgClarity} />
                    <HealthBar label="Dependencies" value={advancedMetrics.dependencies.safety} />
                    <HealthBar label="Completeness" value={advancedMetrics.completeness.score} />
                  </div>
                </div>
                
                <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[3.5rem] p-8 backdrop-blur-3xl flex flex-col justify-center gap-4 shadow-2xl">
                  <MetricItem icon={Code} label="Total LOC" value={advancedMetrics.basicStats.totalLoC.toLocaleString()} color="blue" />
                  <MetricItem icon={FileText} label="File Count" value={advancedMetrics.basicStats.fileCount} color="purple" />
                  <MetricItem icon={Activity} label="Complexity" value={`${advancedMetrics.codeQuality.avgComplexity} avg`} color="orange" />
                  <MetricItem icon={ShieldCheck} label="Vulnerabilities" value={advancedMetrics.dependencies.vulnerable} color="red" />
                </div>

                <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[3.5rem] p-8 backdrop-blur-3xl flex flex-col justify-center gap-4 shadow-2xl">
                  <MetricItem icon={Microscope} label="Robustness" value={`${advancedMetrics.robustness.errorHandling}%`} color="yellow" />
                  <MetricItem icon={Network} label="Modularity" value={`${advancedMetrics.scalability.modularity}%`} color="emerald" />
                  <MetricItem icon={Construction} label="Maintainability" value={`${advancedMetrics.evolution.maintainability}/100`} color="blue" />
                  <MetricItem icon={CheckCircle2} label="Consistency" value={`${advancedMetrics.codeQuality.styleConsistency}%`} color="purple" />
                </div>
              </div>

              {/* Categorized Detailed Panels */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* 1. Code Quality */}
                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-blue-500 mb-2"><Code size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">1. Code Quality</h4></div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Complexity Rating</span><span className="text-xs font-black text-blue-400">{advancedMetrics.codeQuality.complexityLabel}</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Max Complexity</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.codeQuality.maxComplexity)}</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Duplicates</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.codeQuality.duplicateCode)}%</span></div>
                  </div>
                </div>

                {/* 2. Structure */}
                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-purple-500 mb-2"><Layout size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">2. Structure</h4></div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Org Clarity</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.structure.orgClarity)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Dead Code</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.structure.deadCode)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Coupling</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.structure.couplingScore)} avg</span></div>
                  </div>
                </div>

                {/* 3. Dependencies */}
                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-orange-500 mb-2"><Box size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">3. Dependencies</h4></div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Freshness</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.dependencies.freshness)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Vulnerabilities</span><span className="text-xs font-black text-red-500">{advancedMetrics.dependencies.vulnerable}</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Footprint</span><span className="text-xs font-black text-white">{advancedMetrics.dependencies.footprint} deps</span></div>
                  </div>
                </div>

                {/* 4. Evolution */}
                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-emerald-500 mb-2"><Activity size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">4. Evolution</h4></div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Last Update</span><span className="text-xs font-black text-emerald-400">{advancedMetrics.evolution.recency}</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Stability</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.evolution.stability)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Maintainability</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.evolution.maintainability)}</span></div>
                  </div>
                </div>

                {/* 5. Completeness */}
                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-blue-400 mb-2"><BookOpen size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">5. Completeness</h4></div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className={`p-2 rounded-lg text-center text-[10px] font-black uppercase ${advancedMetrics.completeness.readme.status ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500 animate-pulse'}`}>README</div>
                    <div className={`p-2 rounded-lg text-center text-[10px] font-black uppercase ${advancedMetrics.completeness.instructions.status ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500 animate-pulse'}`}>USAGE</div>
                    <div className={`p-2 rounded-lg text-center text-[10px] font-black uppercase ${advancedMetrics.completeness.config.status ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500 animate-pulse'}`}>CONFIG</div>
                    <div className={`p-2 rounded-lg text-center text-[10px] font-black uppercase ${advancedMetrics.completeness.license.status ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500 animate-pulse'}`}>LICENSE</div>
                  </div>
                  {/* Quality Messages */}
                  <div className="space-y-1 mt-2">
                    {[advancedMetrics.completeness.readme, advancedMetrics.completeness.instructions, advancedMetrics.completeness.license].map((item, idx) => 
                      item.message && (
                        <div key={idx} className="text-[8px] font-bold text-red-400/80 leading-tight flex items-start gap-1.5">
                          <AlertCircle size={8} className="mt-0.5 shrink-0" />
                          <span>{item.message}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* 6. Robustness */}
                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-red-400 mb-2"><ShieldCheck size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">6. Robustness</h4></div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Err Handling</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.robustness.errorHandling)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Validation</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.robustness.inputValidation)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Logging</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.robustness.logging)}%</span></div>
                  </div>
                </div>

                {/* 7. Scalability */}
                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-yellow-500 mb-2"><Cpu size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">7. Scalability</h4></div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Modularity</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.scalability.modularity)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">SoC Score</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.scalability.separationOfConcerns)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Extensibility</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.scalability.extensibility)}%</span></div>
                  </div>
                </div>

                {/* 8. Usability */}
                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-pink-500 mb-2"><CheckCircle2 size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">8. Usability</h4></div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Setup Ease</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.usability.setupEase)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Folder Clarity</span><span className="text-xs font-black text-white">{Math.round(advancedMetrics.usability.folderClarity)}%</span></div>
                    <div className="flex justify-between items-center"><span className="text-[10px] text-zinc-500 font-bold uppercase">Entry Points</span><span className="text-[8px] font-black text-white truncate max-w-[60px]">{advancedMetrics.usability.entryPoints[0] || 'None'}</span></div>
                  </div>
                </div>

                {/* New: Security Issues */}
                <div className="bg-zinc-900/20 border border-red-500/20 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3 text-red-500 mb-2"><ShieldAlert size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">Security Pitfalls</h4></div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Secure Score</span><span className={`text-xs font-black ${advancedMetrics.security.secureScore > 80 ? 'text-emerald-500' : 'text-red-500'}`}>{Math.round(advancedMetrics.security.secureScore)}%</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Secrets Found</span><span className="text-xs font-black text-white">{advancedMetrics.security.secrets}</span></div>
                    <div className="flex justify-between"><span className="text-[10px] text-zinc-500 font-bold uppercase">Risky Functions</span><span className="text-xs font-black text-white">{advancedMetrics.security.dangerousFns}</span></div>
                  </div>
                </div>
              </div>

              {/* 9. Git Statistics Section */}
              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[3.5rem] p-10 backdrop-blur-3xl shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20"><GitBranch className="text-emerald-500" size={24} /></div>
                    <div>
                        <h3 className="text-lg font-black text-white uppercase tracking-[0.2em]">Git Core Statistics</h3>
                        <p className="text-xs font-bold text-zinc-500 mt-1 uppercase tracking-widest">Repository Status & Quality</p>
                    </div>
                  </div>
                  {!advancedMetrics.git.isRepo && <div className="px-6 py-2 bg-red-500/10 border border-red-500/20 rounded-full text-[10px] font-black text-red-500 uppercase tracking-widest">Not a Git Repository</div>}
                </div>

                {advancedMetrics.git.isRepo ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-zinc-950/50 p-6 rounded-3xl border border-zinc-800/50">
                          <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-2">Message Quality</div>
                          <div className="text-3xl font-black text-emerald-500">{advancedMetrics.git.messageQuality}%</div>
                        </div>
                        <div className="bg-zinc-950/50 p-6 rounded-3xl border border-zinc-800/50">
                          <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-2">Dirty Files</div>
                          <div className="text-3xl font-black text-orange-500">{advancedMetrics.git.uncommittedChanges}</div>
                        </div>
                      </div>
                      <div className="bg-zinc-950/30 p-6 rounded-3xl border border-zinc-800/30">
                        <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-4">Recent Commits</div>
                        <div className="space-y-3">
                          {advancedMetrics.git.recentCommits.slice(0, 5).map((c, i) => (
                            <div key={i} className="flex items-center gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
                              <span className="text-[10px] font-bold text-zinc-400 truncate">{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-center bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-10 text-center">
                      <div className="space-y-4">
                        <Sparkles className="text-emerald-500 mx-auto" size={40} />
                        <h4 className="text-sm font-black text-white uppercase tracking-widest">Version Control Insights</h4>
                        <p className="text-xs text-zinc-500 leading-relaxed max-w-sm">Git metadata provides context but is excluded from core health weights to ensure technical index integrity regardless of VCS usage.</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center bg-zinc-950/30 rounded-3xl border border-zinc-800/50 border-dashed">
                    <p className="text-sm font-bold text-zinc-600 uppercase tracking-[0.2em]">This folder is not managed by Git</p>
                    <p className="text-[10px] text-zinc-700 mt-2">Initialize a repository to track activity, stability, and commit quality.</p>
                  </div>
                )}
              </div>

              {/* Language Composition & Original Stats (Bottom) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 opacity-80 hover:opacity-100 transition-opacity">
                <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[3.5rem] p-10 backdrop-blur-3xl shadow-2xl group hover:border-emerald-500/30 transition-all duration-500"><div className="flex items-center gap-4 mb-10"><div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20"><PieChart className="text-emerald-500" size={24} /></div><div><h3 className="text-lg font-black text-white uppercase tracking-[0.2em]">Language Composition</h3><p className="text-xs font-bold text-zinc-500 mt-1 uppercase tracking-widest">Codebase DNA</p></div></div>{renderPieChart()}</div>
                <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[3.5rem] p-10 backdrop-blur-3xl shadow-2xl hover:border-blue-500/30 transition-all duration-500"><div className="flex items-center gap-4 mb-10"><div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20"><FileCode className="text-blue-500" size={24} /></div><div><h3 className="text-lg font-black text-white uppercase tracking-[0.2em]">Workspace Context</h3><p className="text-xs font-bold text-zinc-500 mt-1 uppercase tracking-widest">Environment Metrics</p></div></div>
                  <div className="space-y-8">
                    <div className="bg-zinc-950/50 p-6 rounded-3xl border border-zinc-800/50 group"><div className="text-xs font-black text-zinc-600 uppercase tracking-[0.3em] mb-4">Core Directory</div><div className="text-3xl font-black text-white truncate group-hover:text-emerald-500 transition-colors">{folderPath.split(/[\\/]/).pop()}</div></div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="bg-zinc-950/30 p-6 rounded-3xl border border-zinc-800/30 text-center"><div className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-2">Total Files</div><div className="text-4xl font-black text-emerald-500 tabular-nums">{flatList.length}</div></div>
                        <div className="bg-zinc-950/30 p-6 rounded-3xl border border-zinc-800/30 text-center"><div className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-2">Avg File Size</div><div className="text-xl font-black text-blue-500 uppercase tracking-tighter mt-2">{projectMetrics.avgFileSize} KB</div></div>
                    </div>
                  </div>
                </div>
              </div>

              {(diagrams.dependency || diagrams.architecture) && (
                <div className="space-y-12">
                  <section className="bg-zinc-900/30 border border-zinc-800/50 rounded-[4rem] p-12 backdrop-blur-3xl shadow-2xl hover:border-emerald-500/20 transition-all duration-700">
                    <div className="flex items-center gap-4 mb-10"><div className="w-3 h-12 bg-emerald-500 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)]" /><h3 className="text-3xl font-black text-white tracking-tighter">System Architecture</h3></div>
                    <div className="bg-zinc-950/80 rounded-[3rem] border border-zinc-800/50 shadow-inner flex items-center justify-center overflow-hidden"><Mermaid chart={diagrams.architecture} id="arch" /></div>
                  </section>
                  <section className="bg-zinc-900/30 border border-zinc-800/50 rounded-[4rem] p-12 backdrop-blur-3xl shadow-2xl hover:border-blue-500/20 transition-all duration-700">
                    <div className="flex items-center gap-4 mb-10"><div className="w-3 h-12 bg-blue-500 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.5)]" /><h3 className="text-3xl font-black text-white tracking-tighter">Dependency Network</h3></div>
                    <div className="bg-zinc-950/80 rounded-[3rem] border border-zinc-800/50 shadow-inner flex items-center justify-center overflow-hidden"><Mermaid chart={diagrams.dependency} id="dep" /></div>
                  </section>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default DocView
