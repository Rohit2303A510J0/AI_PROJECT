import React, { useState } from 'react'
import { X, Save, Server, Key, Cpu, Loader2, CheckCircle } from 'lucide-react'

function Settings({ config, setConfig, onClose }) {
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setConfig(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const savePayload = {
        geminiApiKey: config.provider === 'gemini' ? config.apiKey : '',
        groqApiKey: config.provider === 'groq' ? config.apiKey : '',
      }
      
      const currentStored = await window.electron.getConfig()
      if (config.provider === 'gemini') {
          savePayload.groqApiKey = currentStored.groqApiKey
      } else if (config.provider === 'groq') {
          savePayload.geminiApiKey = currentStored.geminiApiKey
      }

      await window.electron.saveConfig(savePayload)
      setSaved(true)
      setTimeout(() => {
        setSaved(false)
        onClose()
      }, 1000)
    } catch (err) {
      alert('Failed to save config: ' + err.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600/20 rounded-lg">
              <Key size={20} className="text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-zinc-100">Settings</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 hover:text-zinc-200">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Server size={14} />
              AI Provider
            </label>
            <select 
              name="provider"
              value={config.provider}
              onChange={handleChange}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all appearance-none cursor-pointer"
            >
              <option value="gemini">Google Gemini</option>
              <option value="groq">Groq (Llama 3)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Cpu size={14} />
              Model Name
            </label>
            <input 
              name="model"
              value={config.model}
              onChange={handleChange}
              placeholder={config.provider === 'gemini' ? 'gemini-1.5-flash-latest' : 'llama-3.1-8b-instant'}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Key size={14} />
              API Key
            </label>
            <div className="relative">
              <input 
                type="password"
                name="apiKey"
                value={config.apiKey}
                onChange={handleChange}
                placeholder="Paste your API key here..."
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 pr-10 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
              />
              <Key size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600" />
            </div>
            <p className="text-[10px] text-zinc-600 italic px-1">Keys are stored locally in .env.example</p>
          </div>
        </div>

        <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all shadow-xl active:scale-[0.98] disabled:opacity-50
              ${saved ? 'bg-emerald-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20'}`}
          >
            {isSaving ? <Loader2 className="animate-spin" size={20} /> : saved ? <CheckCircle size={20} /> : <Save size={20} />}
            {saved ? 'Settings Saved!' : 'Apply Configuration'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Settings
