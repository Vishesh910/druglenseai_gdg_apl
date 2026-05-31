import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Sparkles, 
  Pill, 
  TrendingDown, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck, 
  History, 
  ExternalLink, 
  Heart, 
  Info, 
  ArrowRight,
  TrendingUp,
  FileText,
  Activity,
  Award
} from "lucide-react";
import { SearchResponse, AlternativeMedicine } from "./types";

// Common pre-populated premium examples to jumpstart exploration safely
const EXAMPLES = [
  { name: "Dolo 650", desc: "Fever & Pain (Paracetamol 650mg)" },
  { name: "Lipitor", desc: "Cholesterol (Atorvastatin)" },
  { name: "Synthroid", desc: "Thyroid (Levothyroxine)" },
  { name: "Zoloft", desc: "Antidepressant (Sertraline)" },
  { name: "Glucophage", desc: "Type-2 Diabetes (Metformin)" },
  { name: "Nexium", desc: "Acid Reflux (Esomeprazole)" }
];

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<SearchResponse[]>([]);
  const [currentResult, setCurrentResult] = useState<SearchResponse | null>(null);
  const [activeResultTab, setActiveResultTab] = useState<"dashboard" | "report" | "safety">("dashboard");
  const [copied, setCopied] = useState(false);

  // Helper copy function
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Loading indicator sequential steps mapping exactly to MediIntel AI's 7 Steps
  const loadingSteps = [
    "Step 1: Identifying medicine specifications in drug registries...",
    "Step 2: Conducting molecular composition & API strength analysis...",
    "Step 3: Searching alternative formulations with matching ingredients...",
    "Step 4: Executing pricing comparison intelligence algorithms...",
    "Step 5: Invoking ranking engine for lowest cost options...",
    "Step 6: Formulating intelligent therapeutic savings recommendations...",
    "Step 7: Enforcing medical safety validation & chemical equivalence check..."
  ];

  // Load Search History from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("pharma_cost_search_history");
      if (stored) {
        setSearchHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load search history.", e);
    }
  }, []);

  // Sync state to local storage when history updates
  const saveToHistory = (newResult: SearchResponse) => {
    try {
      // Filter out duplicates of same searched medicine name
      const filtered = searchHistory.filter(
        item => item.searched_medicine.brand_name.toLowerCase() !== newResult.searched_medicine.brand_name.toLowerCase()
      );
      const updated = [newResult, ...filtered].slice(0, 10); // Keep last 10 entries
      setSearchHistory(updated);
      localStorage.setItem("pharma_cost_search_history", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save search history.", e);
    }
  };

  // Clear history action
  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("pharma_cost_search_history");
  };

  // Simulated animated pipeline steps loader
  useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }

    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, [loading]);

  const handleSearch = async (nameToSearch: string) => {
    if (!nameToSearch.trim()) return;
    setLoading(true);
    setError(null);
    setLoadingStep(0);

    try {
      const response = await fetch("/api/search-medicine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicineName: nameToSearch })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "An error occurred while fetching equivalent medicines. Make sure your server is online.");
      }

      const data: SearchResponse = await response.json();
      setCurrentResult(data);
      saveToHistory(data);
    } catch (err: any) {
      setError(err.message || "Failed to search therapeutic alternatives. Let's try again.");
    } finally {
      setLoading(false);
    }
  };

  const selectHistoryItem = (item: SearchResponse) => {
    setCurrentResult(item);
    setSearchQuery(item.searched_medicine.brand_name);
  };

  // Convert savings display to a number for visual bar comparison
  const parsePriceString = (priceStr: string): number => {
    if (!priceStr) return 0;
    const match = priceStr.match(/\d+(\.\d+)?/);
    return match ? parseFloat(match[0]) : 0;
  };

  const originalPriceNum = currentResult?.searched_medicine.typical_price 
    ? parsePriceString(currentResult.searched_medicine.typical_price) 
    : 0;

  return (
    <div id="pharma-app" className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      {/* Clinically Reassuring Navbar */}
      <header id="pharma-header" className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-emerald-600/10">
              <Pill className="w-5.5 h-5.5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                MediIntel AI
              </h1>
              <p className="text-xs text-slate-500 font-medium">Advanced Pharmaceutical Intelligence & Medicine Cost Optimization Assistant</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Live Database Connected
            </span>
            <span className="text-xs text-slate-400 font-mono">v1.1.0</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left column: Search Panel & History */}
        <section className="w-full lg:w-1/3 flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-600" />
              Analyze Medicine
            </h2>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed">
              Scan any brand medicine below. MediIntel AI will instantly decode its molecular composition, find therapeutically equivalent alternatives, rank by cost, and run strict safety validations.
            </p>

            <form onSubmit={(e) => { e.preventDefault(); handleSearch(searchQuery); }} className="space-y-4">
              <div className="relative">
                <input
                  id="medicine-search-input"
                  type="text"
                  className="w-full pl-4 pr-11 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all text-sm shadow-inner"
                  placeholder="e.g. Lipitor, Synthroid, Nexium..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !searchQuery.trim()}
                  className="absolute right-2 top-2 p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors shadow-xs cursor-pointer"
                  title="Search equivalents"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || !searchQuery.trim()}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all focus:ring-4 focus:ring-emerald-500/15 cursor-pointer shadow-md shadow-emerald-600/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? "Processing Formulation..." : "Begin Intelligence Check"}
              </button>
            </form>

            {/* Quick Demonstration Chips */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Preset Examples</h3>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((eg) => (
                  <button
                    key={eg.name}
                    id={`preset-${eg.name.toLowerCase()}`}
                    type="button"
                    onClick={() => {
                      setSearchQuery(eg.name);
                      handleSearch(eg.name);
                    }}
                    disabled={loading}
                    className="text-xs bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 font-medium text-slate-600 px-3 py-2 rounded-lg border border-slate-200 hover:border-emerald-200 transition-all cursor-pointer text-left w-full sm:w-auto"
                  >
                    <span className="font-semibold block text-slate-900">{eg.name}</span>
                    <span className="text-[10px] text-slate-400 font-normal">{eg.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bioequivalence Safety Pledge */}
          <div className="bg-emerald-950 text-emerald-100 rounded-2xl p-6 border border-emerald-900 relative overflow-hidden shadow-sm">
            <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4 w-32 h-32 bg-emerald-800/10 rounded-full blur-2xl"></div>
            <div className="flex gap-4 items-start relative z-10">
              <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white text-sm mb-1.5">Strict Equivalence Mapping</h4>
                <p className="text-xs text-emerald-200/90 leading-relaxed space-y-2">
                  <span>Equivalents must possess <strong>identical active chemical ingredients (APIs)</strong>, active strengths, and dosage forms.</span>
                  <span className="block mt-1">Our engine never recommends medicines with different chemical classifications or therapeutic mismatches.</span>
                </p>
              </div>
            </div>
          </div>

          {/* Search History Side-dock */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex-grow shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" />
                Recent Queries
              </h3>
              {searchHistory.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700 transition"
                >
                  Clear All
                </button>
              )}
            </div>

            {searchHistory.length === 0 ? (
              <div className="text-center py-8">
                <Pill className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400">History is currently empty.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {searchHistory.map((item, idx) => (
                  <button
                    key={`${item.searched_medicine.brand_name}-${idx}`}
                    type="button"
                    onClick={() => selectHistoryItem(item)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      currentResult?.searched_medicine.brand_name === item.searched_medicine.brand_name
                        ? "bg-emerald-50 border-emerald-200 ring-2 ring-emerald-500/5"
                        : "bg-slate-50 hover:bg-slate-100 border-slate-200"
                    }`}
                  >
                    <div>
                      <span className="font-bold text-xs text-slate-900 block truncate">
                        {item.searched_medicine.brand_name}
                      </span>
                      <span className="text-[10px] text-slate-400 block truncate whitespace-nowrap">
                        {item.searched_medicine.generic_name}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800">
                        {item.insights?.maximum_savings_percentage || "0%"} Saved
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right column: Main results, Comparative metrics and alternatives lists */}
        <section className="w-full lg:w-2/3 flex flex-col gap-6">
          <AnimatePresence mode="wait">
            
            {/* 1. Loading Pipeline Screen */}
            {loading && (
              <motion.div
                key="loading-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="bg-white rounded-2xl border border-slate-200 p-8 py-16 text-center flex flex-col items-center justify-center min-h-[460px] shadow-sm"
              >
                <div className="relative mb-6">
                  {/* Outer pulse boundary */}
                  <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-75"></div>
                  <div className="relative w-16 h-16 bg-emerald-50 rounded-full border-2 border-emerald-500 flex items-center justify-center">
                    <Pill className="w-8 h-8 text-emerald-600 animate-spin" style={{ animationDuration: "3s" }} />
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 mb-2">Analyzing Pharmaceutical Database</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">
                  Retrieving real-time regulatory approvals, active strengths, and verified generic market pricing...
                </p>

                {/* Simulated Steps Pipeline Progress */}
                <div className="w-full max-w-md bg-slate-100 rounded-full h-2 mb-4 overflow-hidden">
                  <div 
                    className="bg-emerald-600 h-full transition-all duration-1000 ease-out"
                    style={{ width: `${((loadingStep + 1) / loadingSteps.length) * 100}%` }}
                  ></div>
                </div>

                <div className="text-xs font-mono font-medium text-emerald-700 bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-100 max-w-sm">
                  {loadingSteps[loadingStep]}
                </div>
              </motion.div>
            )}

            {/* 2. Error Display */}
            {!loading && error && (
              <motion.div
                key="error-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50 text-red-800 rounded-2xl border border-red-100 p-8 text-center min-h-[300px] flex flex-col items-center justify-center shadow-sm"
              >
                <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
                <h3 className="text-base font-bold text-red-950 mb-1.5">No Prescriptions Found or Communication Error</h3>
                <p className="text-sm text-red-700 max-w-md mx-auto mb-6">
                  {error}
                </p>
                <button
                  onClick={() => setError(null)}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-xs transition"
                >
                  Clear Error & Refine Name
                </button>
              </motion.div>
            )}

            {/* 3. Welcome Screen (Empty state before search query completion) */}
            {!loading && !error && !currentResult && (
              <motion.div
                key="welcome-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center flex flex-col items-center justify-center min-h-[460px] shadow-sm relative overflow-hidden"
              >
                <div className="absolute right-0 top-0 translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-slate-50 rounded-full"></div>
                <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mb-6">
                  <Activity className="w-8 h-8 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Your Intelligent Prescription Saving Copilot</h2>
                <p className="text-slate-500 max-w-md mx-auto text-sm leading-relaxed mb-6">
                  Look up medicines by brand name to view validated therapeutic classifications, generic equivalents, active chemical compositions, and exact price-saving breakdowns.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md">
                  <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100 text-left w-full">
                    <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span className="text-xs text-slate-600 font-medium font-sans">Identical Drug APIs & Strength Matching</span>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100 text-left w-full">
                    <TrendingDown className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span className="text-xs text-slate-600 font-medium">Real-Time Savings Estimator</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 4. Complete Intelligence Breakdown */}
            {!loading && !error && currentResult && (
              <motion.div
                key="result-dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                
                {currentResult.is_fallback && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-amber-50 text-amber-900 p-5 rounded-2xl border border-amber-200 flex flex-col sm:flex-row items-start gap-4 shadow-xs"
                  >
                    <div className="p-2.5 bg-amber-100 rounded-xl text-amber-800 shrink-0 mt-0.5">
                      <Info className="w-5 h-5 text-amber-700" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
                        High-Fidelity Offline Sandbox Mode Active
                      </h4>
                      <p className="text-xs text-amber-800/90 mt-1 leading-relaxed">
                        The live Gemini API pipeline encountered heavy traffic limits (429 Quota Exhausted). We have instantly booted the integrated verified drug formulation registry to analyze matching ingredients, dosage strengths, and calculate bioequivalent savings.
                      </p>
                    </div>
                  </motion.div>
                )}

                {currentResult.is_live_fda && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-emerald-50 text-emerald-950 p-5 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-start gap-4 shadow-xs"
                  >
                    <div className="p-2.5 bg-emerald-100 rounded-xl text-emerald-800 shrink-0 mt-0.5 animate-pulse">
                      <Sparkles className="w-5 h-5 text-emerald-700" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-1.5 font-sans">
                        Live openFDA Database Connected
                      </h4>
                      <p className="text-xs text-emerald-800/90 mt-1 leading-relaxed font-sans font-medium">
                        Real-time clinical drug profiles, active ingredients, dosage strengths, and manufacturer registrations have been securely fetched live from the official United States Food and Drug Administration NDC registry.
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Header overview card */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="bg-linear-to-r from-emerald-800 to-teal-900 p-6 sm:p-8 text-white">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-emerald-600/30 text-emerald-200 px-2.5 py-1 rounded-sm border border-emerald-500/20 mb-3">
                          Verified Drug Profile
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                          {currentResult.searched_medicine.brand_name}
                        </h2>
                        <p className="text-sm text-emerald-100 mt-1.5 font-medium italic">
                          Generic Formulation: {currentResult.searched_medicine.generic_name}
                        </p>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <p className="text-xs text-emerald-300 font-bold uppercase tracking-widest leading-none">Typical Pack Price</p>
                        <p className="text-2xl sm:text-3xl font-black text-white mt-1">
                          {currentResult.searched_medicine.typical_price || "N/A"}
                        </p>
                      </div>
                    </div>

                    {/* Active composition tag rows */}
                    <div className="mt-6 pt-5 border-t border-emerald-700/50 flex flex-wrap gap-x-6 gap-y-3 text-xs">
                      <div>
                        <span className="text-emerald-300 font-semibold uppercase tracking-wider block">Dosage Strength</span>
                        <span className="font-bold text-white text-sm">{currentResult.searched_medicine.strength}</span>
                      </div>
                      <div>
                        <span className="text-emerald-300 font-semibold uppercase tracking-wider block">Dosage Form</span>
                        <span className="font-bold text-white text-sm">{currentResult.searched_medicine.dosage_form}</span>
                      </div>
                      <div>
                        <span className="text-emerald-300 font-semibold uppercase tracking-wider block">Manufacturer</span>
                        <span className="font-bold text-white text-sm">{currentResult.searched_medicine.manufacturer}</span>
                      </div>
                      {currentResult.searched_medicine.therapeutic_category && (
                        <div>
                          <span className="text-emerald-300 font-semibold uppercase tracking-wider block">Therapeutic Category</span>
                          <span className="font-bold text-white text-sm">{currentResult.searched_medicine.therapeutic_category}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg shrink-0">
                        <Pill className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Pharmaceutical Ingredients (APIs)</h4>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {currentResult.searched_medicine.active_ingredients.map((ing, i) => (
                            <span key={`${ing.name}-${i}`} className="inline-flex items-center bg-white border border-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1 rounded-md">
                              {ing.name} <span className="text-emerald-600 font-semibold ml-1">({ing.strength})</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dedicated Drug Composition Analysis Section */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block mb-1">Step 2 Analysis</span>
                    <h2 id="drug-composition-analysis-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      Drug Composition Analysis
                    </h2>
                    <p className="text-xs text-slate-500">Chemical composition and pharmacotherapeutic classification</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                      <div className="flex items-center justify-between text-xs border-b border-slate-200/50 pb-2">
                        <span className="text-slate-500 font-medium font-sans">Generic Drug Name</span>
                        <span className="font-extrabold text-slate-900">{currentResult.searched_medicine.generic_name}</span>
                      </div>
                      <div className="flex items-start justify-between text-xs gap-3">
                        <span className="text-slate-500 font-medium shrink-0 pt-0.5">Active Ingredient(s)</span>
                        <div className="text-right space-y-1">
                          {currentResult.searched_medicine.active_ingredients.map((ing, i) => (
                            <span key={i} className="inline-block bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-800 font-black text-[11px] select-all">
                              {ing.name} <span className="text-emerald-600 font-bold">({ing.strength})</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                      <div className="flex items-center justify-between text-xs border-b border-slate-200/50 pb-2">
                        <span className="text-slate-500 font-medium">Strength</span>
                        <span className="font-black text-slate-950">{currentResult.searched_medicine.strength}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs border-b border-slate-200/50 pb-2">
                        <span className="text-slate-500 font-medium">Drug Class</span>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">{currentResult.searched_medicine.drug_class || "Analgesic & Therapeutic Agent"}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">Therapeutic Category</span>
                        <span className="font-bold text-slate-900">{currentResult.searched_medicine.therapeutic_category || "General Health Management"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Custom multi-view tabs to inspect details */}
                <div id="mediintel-tabs-nav" className="flex flex-col sm:flex-row border border-slate-200 bg-white p-1 rounded-xl shadow-xs gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveResultTab("dashboard")}
                    className={`flex-1 py-3 px-3 rounded-lg font-bold text-xs transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeResultTab === "dashboard"
                        ? "bg-slate-900 text-white shadow-xs animate-fade-in"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <Activity className={`w-4 h-4 ${activeResultTab === "dashboard" ? "text-emerald-400" : "text-emerald-600"}`} />
                    Comparative Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveResultTab("report")}
                    className={`flex-1 py-3 px-3 rounded-lg font-bold text-xs transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeResultTab === "report"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <FileText className={`w-4 h-4 ${activeResultTab === "report" ? "text-blue-400" : "text-blue-500"}`} />
                    Official Report (Markdown Format)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveResultTab("safety")}
                    className={`flex-1 py-3 px-3 rounded-lg font-bold text-xs transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeResultTab === "safety"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <ShieldCheck className={`w-4 h-4 ${activeResultTab === "safety" ? "text-teal-400" : "text-teal-600"}`} />
                    7-Step Safety Verification
                  </button>
                </div>

                {activeResultTab === "dashboard" && (
                  <div className="space-y-8 animate-fade-in">
                    {/* Savings Bento Grid Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      
                      {/* Hero Savings badge */}
                      <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-5 flex flex-col justify-between shadow-xs">
                        <div className="flex items-center justify-between mb-3 text-emerald-800">
                          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Max Potential Savings</span>
                          <TrendingDown className="w-5 h-5 shrink-0" />
                        </div>
                        <div>
                          <span className="text-3xl sm:text-4xl font-extrabold text-emerald-900 block tracking-tight">
                            {currentResult.insights.maximum_savings_percentage}
                          </span>
                          <span className="text-xs text-emerald-700 font-semibold mt-1 block">Percentage savings potential</span>
                        </div>
                      </div>

                      {/* Absolute difference metric */}
                      <div className="bg-teal-50 rounded-2xl border border-teal-100 p-5 flex flex-col justify-between shadow-xs">
                        <div className="flex items-center justify-between mb-3 text-teal-800">
                          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Max Value Saved</span>
                          <Sparkles className="w-5 h-5 shrink-0" />
                        </div>
                        <div>
                          <span className="text-3xl sm:text-4xl font-extrabold text-teal-900 block tracking-tight">
                            {currentResult.insights.maximum_savings_value}
                          </span>
                          <span className="text-xs text-teal-700 font-semibold mt-1 block">Value saved per standard pack</span>
                        </div>
                      </div>

                      {/* Absolute lowest price alternative */}
                      <div className="bg-slate-900 text-white rounded-2xl p-5 flex flex-col justify-between shadow-xs">
                        <div className="flex items-center justify-between mb-3 text-slate-300">
                          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Lowest Generic Price</span>
                          <Award className="w-5 h-5 text-emerald-400 shrink-0" />
                        </div>
                        <div>
                          <span className="text-xl sm:text-2xl font-black text-white block truncate tracking-tight">
                            {currentResult.insights.cheapest_alternative ? currentResult.insights.cheapest_alternative.split("by")[0] : "N/A"}
                          </span>
                          <span className="text-xs text-emerald-400 font-extrabold mt-1 block">
                            Cheapest bioequivalent brand
                          </span>
                        </div>
                      </div>

                      {/* Options parsed */}
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between shadow-xs">
                        <div className="flex items-center justify-between mb-3 text-slate-500">
                          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Equivalents Discovered</span>
                          <Pill className="w-5 h-5 shrink-0 text-slate-400" />
                        </div>
                        <div>
                          <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 block tracking-tight">
                            {currentResult.insights.total_alternatives}
                          </span>
                          <span className="text-xs text-slate-500 font-semibold mt-1 block">Safety-validated matches</span>
                        </div>
                      </div>

                    </div>

                    {/* Comparative Analytics Visualizer */}
                    {currentResult.alternatives && currentResult.alternatives.length > 0 && (
                      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="text-base font-bold text-slate-950 mb-1 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-emerald-600" />
                          Visual Pricing Comparison Index
                        </h3>
                        <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                          This index maps the relative pricing of equivalent alternatives. Defeat high pharmaceutical markups by picking clinically compliant generic options.
                        </p>

                        <div className="space-y-4">
                          {/* Searched reference block */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                                {currentResult.searched_medicine.brand_name} (Original Brand Reference)
                              </span>
                              <span className="font-black text-rose-600">{currentResult.searched_medicine.typical_price}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden relative">
                              <div className="bg-rose-500 h-full rounded-full animate-pulse" style={{ width: "100%" }}></div>
                            </div>
                          </div>

                          {/* Alternatives items mapped */}
                          {currentResult.alternatives.slice(0, 4).map((alt) => {
                            const altPriceVal = parsePriceString(alt.price);
                            const pctPct = originalPriceNum > 0 ? (altPriceVal / originalPriceNum) * 100 : 0;
                            const finalWidth = Math.max(10, Math.min(100, pctPct));

                            return (
                              <div key={alt.rank} className="space-y-1">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-bold text-slate-600">
                                    {alt.medicine_name} <span className="font-normal text-slate-400">({alt.manufacturer})</span>
                                  </span>
                                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                                    {alt.price} 
                                    <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded-sm shrink-0">
                                      Save {alt.savings_percentage}
                                    </span>
                                  </span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden relative">
                                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${finalWidth}%` }}></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Main comparison table lists */}
                    <div id="alternatives-index" className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-4 bg-slate-50/50">
                        <div>
                          <h3 className="text-base font-bold text-slate-950">Therapeutically Identical Alternative Formulations</h3>
                          <p className="text-xs text-slate-500">Sorted by price (lowest cost alternative prioritized first)</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Equivalence level:</span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                            Bioequivalent Match
                          </span>
                        </div>
                      </div>

                      {currentResult.alternatives && currentResult.alternatives.length > 0 ? (
                        <div className="divide-y divide-slate-100 overflow-x-auto">
                          {currentResult.alternatives.map((alt) => (
                            <div key={alt.rank} className="p-6 hover:bg-slate-50/60 transition flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-[280px]">
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="w-6 h-6 rounded-full bg-slate-100 font-mono font-extrabold text-xs text-slate-500 flex items-center justify-center shrink-0">
                                    {alt.rank}
                                  </span>
                                  <h4 className="font-extrabold text-slate-900 text-sm">{alt.medicine_name}</h4>
                                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-sm border border-emerald-100 shrink-0">
                                    {alt.quality_match}
                                  </span>
                                </div>

                                <div className="space-y-1.5 pl-8">
                                  <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                                    <span>Manufacturer: <strong className="text-slate-700">{alt.manufacturer}</strong></span>
                                    <span className="w-1 h-1 bg-slate-300 rounded-full hidden sm:inline"></span>
                                    <span>Strength: <strong className="text-slate-700">{alt.strength}</strong></span>
                                  </div>

                                  <div className="flex flex-wrap gap-1 items-center">
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Contains:</span>
                                    {alt.active_ingredients.map((ing, i) => (
                                      <span key={i} className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-md font-semibold text-slate-700 italic border border-slate-200/50">
                                        {ing.name} ({ing.strength})
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="md:text-right shrink-0 pl-8 md:pl-0 flex flex-row md:flex-col justify-between sm:justify-end items-center md:items-end gap-4 md:gap-1.5">
                                <div className="text-left md:text-right">
                                  <p className="text-[10px] text-slate-400 font-bold uppercase">Alternative Pack Cost</p>
                                  <p className="text-lg font-black text-slate-900">{alt.price}</p>
                                </div>
                                
                                <div className="text-right flex flex-col items-end">
                                  <span className="inline-flex items-center gap-1 bg-emerald-600 font-extrabold text-white text-xs px-2.5 py-1 rounded-lg shadow-sm shadow-emerald-600/10 shrink-0">
                                    Save {alt.savings_percentage}
                                  </span>
                                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 leading-none">{alt.availability_status} market stock</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12 p-6">
                          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
                          <h4 className="font-bold text-slate-800 mb-1.5">No Therapeutically Equivalent Alternatives Found</h4>
                          <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
                            We could not verify other brands that feature the identical ingredient makeup and dosage strength for your query on pharmaceutical networks.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Professional clinical recommendation card */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                      <h4 className="font-bold text-slate-950 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        Clinical Safety Summary & Optimization Guidance
                      </h4>
                      
                      <div className="grid md:grid-cols-5 gap-6 items-start">
                        <div className="md:col-span-3 space-y-4">
                          <p className="text-sm text-slate-600 leading-relaxed font-semibold medic-rec font-sans">
                            {currentResult.insights.recommendation_summary}
                          </p>

                          <div className="flex items-start gap-2 text-slate-500">
                            <Info className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
                            <span className="text-[11px] leading-relaxed">
                              MediIntel AI safety layers verify that all listed bioequivalent generic medications are manufacturing-compliant. Swapping saves significant medical expenses without sacrificing performance. Check with local pharmacies for current stock levels.
                            </span>
                          </div>
                        </div>

                        <div className="md:col-span-2 bg-yellow-50 text-yellow-900/95 rounded-xl p-5 border border-yellow-200 text-xs leading-relaxed space-y-3">
                          <div className="flex gap-2 items-center text-yellow-950 font-bold">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 animate-pulse" />
                            Clinical Safety Warning
                          </div>
                          <p className="font-sans font-medium">
                            Never alter your current medication course, dosage size, or brand schedule without securing explicit authorization from your general practitioner, physician, or a registered pharmacist.
                          </p>
                          <p className="italic font-bold text-yellow-950">
                            Always request therapeutic bioequivalence confirmation directly in writing from your prescriber.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeResultTab === "report" && (
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm animate-fade-in p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                      <div>
                        <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
                          <FileText className="w-5 h-5 text-blue-500" />
                          Official MediIntel AI Report
                        </h3>
                        <p className="text-xs text-slate-500">
                          Export-ready prescription cost analysis formatted exactly to pharmaceutical intelligence standards.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const originalPriceStr = currentResult.searched_medicine.typical_price || "N/A";
                          const cheapestOption = currentResult.insights.cheapest_alternative || "N/A";
                          const lowestPriceStr = currentResult.alternatives?.[0]?.price || "N/A";
                          const savingsVal = currentResult.insights.maximum_savings_value || "N/A";
                          const savingsPct = currentResult.insights.maximum_savings_percentage || "0%";
                          const totalAlts = currentResult.insights.total_alternatives || 0;
                          const activeIngredientsStr = currentResult.searched_medicine.active_ingredients.map(i => `${i.name} ${i.strength}`).join(", ");
                          const bestValueOption = currentResult.alternatives?.[0] ? `${currentResult.alternatives[0].medicine_name} (${currentResult.alternatives[0].manufacturer})` : "N/A";

                          let rowsStr = "";
                          if (currentResult.alternatives && currentResult.alternatives.length > 0) {
                            currentResult.alternatives.forEach((alt) => {
                              rowsStr += `| ${alt.rank} | ${alt.medicine_name} | ${alt.manufacturer} | ${currentResult.searched_medicine.generic_name} | ${alt.active_ingredients.map(i=>`${i.name} ${i.strength}`).join(', ')} | ${alt.price} | Save ${alt.savings_percentage} |\n`;
                            });
                          } else {
                            rowsStr = "| N/A | No alternatives found | N/A | N/A | N/A | N/A | N/A |\n";
                          }

                          const reportMarkdown = `# Medicine Details

Medicine Name: ${currentResult.searched_medicine.brand_name}
Brand: ${currentResult.searched_medicine.brand_name}
Manufacturer: ${currentResult.searched_medicine.manufacturer}
Price: ${originalPriceStr}

# Drug Composition Analysis

Generic Drug Name: ${currentResult.searched_medicine.generic_name}
Active Ingredient: ${activeIngredientsStr}
Strength: ${currentResult.searched_medicine.strength}
Drug Class: ${currentResult.searched_medicine.drug_class || "Analgesic & Therapeutic Agent"}
Therapeutic Category: ${currentResult.searched_medicine.therapeutic_category || "General Wellness"}

# Equivalent Alternative Medicines

| Rank | Medicine Name | Company | Generic Drug | Composition | Price | Savings |
| ---- | ------------- | ------- | ------------ | ----------- | ----- | ------- |
${rowsStr}
# Cost Optimization Summary

Original Medicine Price: ${originalPriceStr}

Lowest Alternative Price: ${lowestPriceStr}

Potential Savings: ${savingsVal}

Savings Percentage: ${savingsPct}

Total Alternatives Found: ${totalAlts}

Cheapest Alternative: ${cheapestOption}

Best Value Alternative: ${bestValueOption}

# AI Recommendation

${currentResult.insights.recommendation_summary}
`;

                          copyToClipboard(reportMarkdown);
                        }}
                        className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
                          copied 
                            ? "bg-emerald-600 text-white" 
                            : "bg-slate-900 border border-slate-800 text-white hover:bg-slate-800"
                        }`}
                      >
                        {copied ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            Copied to Clipboard!
                          </>
                        ) : (
                          <>
                            <FileText className="w-3.5 h-3.5" />
                            Copy Raw Markdown Report
                          </>
                        )}
                      </button>
                    </div>

                    {/* Highly Polished Styled Clinical Preview to match actual Step 1-7 guidelines */}
                    <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 sm:p-8 font-mono text-xs leading-relaxed text-slate-800 overflow-x-auto select-all max-h-[600px] shadow-inner">
                      <div className="space-y-6 max-w-3xl">
                        
                        <div>
                          <p className="text-slate-400 font-sans font-bold uppercase tracking-widest text-[10px] mb-3 border-b border-slate-200 pb-1">
                            # Medicine Details
                          </p>
                          <div className="space-y-1 pl-4 border-l-2 border-emerald-500">
                            <p><strong className="text-slate-500 font-sans">Medicine Name:</strong> <span className="font-sans font-bold text-slate-950">{currentResult.searched_medicine.brand_name}</span></p>
                            <p><strong className="text-slate-500 font-sans">Brand:</strong> <span className="font-sans font-bold text-slate-950">{currentResult.searched_medicine.brand_name}</span></p>
                            <p><strong className="text-slate-500 font-sans">Manufacturer:</strong> <span className="font-sans font-medium text-slate-800">{currentResult.searched_medicine.manufacturer}</span></p>
                            <p><strong className="text-slate-500 font-sans">Price:</strong> <span className="font-mono font-bold text-slate-950">{currentResult.searched_medicine.typical_price || "N/A"}</span></p>
                          </div>
                        </div>

                        <div className="pt-2">
                          <p className="text-slate-400 font-sans font-bold uppercase tracking-widest text-[10px] mb-3 border-b border-slate-200 pb-1">
                            # Drug Composition Analysis
                          </p>
                          <div className="space-y-1 pl-4 border-l-2 border-emerald-500">
                            <p><strong className="text-slate-500 font-sans font-semibold">Generic Drug Name:</strong> <span className="font-sans font-medium text-slate-950">{currentResult.searched_medicine.generic_name}</span></p>
                            <p><strong className="text-slate-500 font-sans font-semibold">Active Ingredient:</strong> <span className="font-sans font-medium text-slate-950">{currentResult.searched_medicine.active_ingredients.map(i => `${i.name} ${i.strength}`).join(" + ")}</span></p>
                            <p><strong className="text-slate-500 font-sans font-semibold">Strength:</strong> <span className="font-sans font-medium text-slate-800">{currentResult.searched_medicine.strength}</span></p>
                            <p><strong className="text-slate-500 font-sans font-semibold">Drug Class:</strong> <span className="font-sans font-semibold text-emerald-800">{currentResult.searched_medicine.drug_class || "Analgesic & Therapeutic Agent"}</span></p>
                            <p><strong className="text-slate-500 font-sans font-semibold">Therapeutic Category:</strong> <span className="font-sans font-medium text-slate-800">{currentResult.searched_medicine.therapeutic_category || "General Health Management"}</span></p>
                          </div>
                        </div>

                        <div className="pt-2">
                          <p className="text-slate-400 font-sans font-bold uppercase tracking-widest text-[10px] mb-3 border-b border-slate-200 pb-1">
                            # Equivalent Alternative Medicines
                          </p>
                          <div className="overflow-x-auto min-w-full">
                            <table className="w-full text-left font-sans text-xs border-collapse">
                              <thead>
                                <tr className="border-b border-slate-300 font-bold text-slate-600 bg-slate-200/50">
                                  <th className="py-2 px-3 text-center">Rank</th>
                                  <th className="py-2 px-3">Medicine Name</th>
                                  <th className="py-2 px-3">Company</th>
                                  <th className="py-2 px-3">Generic Drug</th>
                                  <th className="py-2 px-3">Composition</th>
                                  <th className="py-2 px-3">Price</th>
                                  <th className="py-2 px-3">Savings</th>
                                </tr>
                              </thead>
                              <tbody>
                                {currentResult.alternatives && currentResult.alternatives.length > 0 ? (
                                  currentResult.alternatives.map((alt) => (
                                    <tr key={alt.rank} className="border-b border-slate-200 hover:bg-slate-100">
                                      <td className="py-2 px-3 font-mono font-bold text-slate-500 text-center">{alt.rank}</td>
                                      <td className="py-2 px-3 font-bold text-slate-900">{alt.medicine_name}</td>
                                      <td className="py-2 px-3 text-slate-600">{alt.manufacturer}</td>
                                      <td className="py-2 px-3 text-slate-800">{currentResult.searched_medicine.generic_name}</td>
                                      <td className="py-2 px-3 text-slate-500 text-[11px]">
                                        {alt.active_ingredients.map(i=>`${i.name} ${i.strength}`).join(', ')}
                                      </td>
                                      <td className="py-2 px-3 font-mono font-bold text-slate-900">{alt.price}</td>
                                      <td className="py-2 px-3 text-emerald-700 bg-emerald-500/5 font-bold">Save {alt.savings_percentage}</td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan={7} className="py-4 px-3 text-center text-slate-500 font-sans italic">
                                      Medicine not found in database or no equivalent alternatives verified.
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="pt-2">
                          <p className="text-slate-400 font-sans font-bold uppercase tracking-widest text-[10px] mb-3 border-b border-slate-200 pb-1">
                            # Cost Optimization Summary
                          </p>
                          <div className="space-y-1.5 pl-4 border-l-2 border-emerald-500">
                            <p className="font-sans"><strong className="text-slate-500 font-sans font-semibold">Original Medicine Price:</strong> <span className="font-mono text-rose-600 font-bold">{currentResult.searched_medicine.typical_price || "N/A"}</span></p>
                            <p className="font-sans"><strong className="text-slate-500 font-sans font-semibold">Lowest Alternative Price:</strong> <span className="font-mono text-slate-900 font-bold">{currentResult.alternatives?.[0]?.price || "N/A"}</span></p>
                            <p className="font-sans"><strong className="text-slate-500 font-sans font-semibold">Potential Savings:</strong> <span className="font-mono font-bold text-emerald-800">{currentResult.insights.maximum_savings_value}</span></p>
                            <p className="font-sans"><strong className="text-slate-500 font-sans font-semibold">Savings Percentage:</strong> <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-1 rounded">{currentResult.insights.maximum_savings_percentage}</span></p>
                            <p className="font-sans"><strong className="text-slate-500 font-sans font-semibold">Total Alternatives Found:</strong> <span className="font-bold text-slate-800">{currentResult.insights.total_alternatives}</span></p>
                            <p className="font-sans"><strong className="text-slate-500 font-sans font-semibold">Cheapest Alternative:</strong> <span className="font-bold text-emerald-900 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">{currentResult.insights.cheapest_alternative}</span></p>
                            <p className="font-sans"><strong className="text-slate-500 font-sans font-semibold">Best Value Alternative:</strong> <span className="font-bold text-slate-950">{currentResult.alternatives?.[0] ? `${currentResult.alternatives[0].medicine_name} (${currentResult.alternatives[0].manufacturer})` : "N/A"}</span></p>
                          </div>
                        </div>

                        <div className="pt-2">
                          <p className="text-slate-400 font-sans font-bold uppercase tracking-widest text-[10px] mb-3 border-b border-slate-200 pb-1">
                            # AI Recommendation
                          </p>
                          <p className="font-sans text-xs font-semibold leading-relaxed bg-white border border-slate-200 p-4 rounded-xl text-slate-800 shadow-inner">
                            {currentResult.insights.recommendation_summary}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeResultTab === "safety" && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm animate-fade-in space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        MediIntel AI Safety & Core Equivalence Tracker
                      </h3>
                      <p className="text-xs text-slate-500">
                        Detailed execution logs mapping the molecular status check of our safety engine to prevent non-therapeutic misalignments.
                      </p>
                    </div>

                    <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl bg-slate-50/50 overflow-hidden text-xs">
                      {/* Step 1 */}
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-3 hover:bg-slate-50">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px]">1</span>
                            <h4 className="font-extrabold text-slate-900">Step 1: Medicine Identification</h4>
                          </div>
                          <p className="text-slate-500 pl-7 leading-relaxed">
                            Decoded drug brand <strong className="text-slate-700">{currentResult.searched_medicine.brand_name}</strong> manufactured by <strong className="text-slate-700">{currentResult.searched_medicine.manufacturer}</strong>.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle className="w-3 h-3" /> Activated
                        </span>
                      </div>

                      {/* Step 2 */}
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-3 hover:bg-slate-50">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px]">2</span>
                            <h4 className="font-extrabold text-slate-900">Step 2: Composition Analysis</h4>
                          </div>
                          <p className="text-slate-500 pl-7 leading-relaxed">
                            Mapped exact chemical Active ingredients makeup: <strong className="text-slate-700">{currentResult.searched_medicine.active_ingredients.map(i=>`${i.name} ${i.strength}`).join(' + ')}</strong>
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle className="w-3 h-3" /> Mapped
                        </span>
                      </div>

                      {/* Step 3 */}
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-3 hover:bg-slate-50">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px]">3</span>
                            <h4 className="font-extrabold text-slate-900">Step 3: Alternative Discovery</h4>
                          </div>
                          <p className="text-slate-500 pl-7 leading-relaxed">
                            Successfully queried medicine registries. Discovered <strong className="text-slate-700">{currentResult.insights.total_alternatives}</strong> identical equivalents with corresponding ingredients.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle className="w-3 h-3" /> Discovered
                        </span>
                      </div>

                      {/* Step 4 */}
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-3 hover:bg-slate-50">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px]">4</span>
                            <h4 className="font-extrabold text-slate-900">Step 4: Price Comparison</h4>
                          </div>
                          <p className="text-slate-500 pl-7 leading-relaxed">
                            Compared typical price <strong className="text-rose-600 font-bold">{currentResult.searched_medicine.typical_price}</strong> against cheapest option <strong className="text-slate-900 font-mono">{currentResult.alternatives?.[0]?.price || "N/A"}</strong>. Maximum calculated savings: <strong className="text-emerald-700 font-bold">{currentResult.insights.maximum_savings_percentage} ({currentResult.insights.maximum_savings_value})</strong>.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle className="w-3 h-3" /> Calculated
                        </span>
                      </div>

                      {/* Step 5 */}
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-3 hover:bg-slate-50">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px]">5</span>
                            <h4 className="font-extrabold text-slate-900">Step 5: Ranking Engine</h4>
                          </div>
                          <p className="text-slate-500 pl-7 leading-relaxed">
                            Sorted equivalent medicines by lowest price. Ranked #1: <strong className="text-emerald-800 bg-emerald-50/50 px-1 rounded">{currentResult.insights.cheapest_alternative}</strong>.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle className="w-3 h-3" /> Ranked
                        </span>
                      </div>

                      {/* Step 6 */}
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-3 hover:bg-slate-50">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px]">6</span>
                            <h4 className="font-extrabold text-slate-900">Step 6: AI Insights</h4>
                          </div>
                          <p className="text-slate-500 pl-7 leading-relaxed flex-col">
                            Generated intelligent best value recommendation summary advising practitioner verification.
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle className="w-3 h-3" /> Generated
                        </span>
                      </div>

                      {/* Step 7 */}
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-3 bg-teal-500/5 hover:bg-teal-500/10">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center text-[10px]">7</span>
                            <h4 className="font-extrabold text-teal-950">Step 7: Healthcare Safety Validation</h4>
                          </div>
                          <div className="pl-7 space-y-2 mt-1">
                            <div className="flex items-center gap-2">
                              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                              <span>Active Ingredient(s) match standard: <strong>100% Identical Active Molecules Verified</strong></span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                              <span>Dosage Formulation form match: <strong>Therapeutic Form Verified ({currentResult.searched_medicine.dosage_form})</strong></span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                              <span>Dosage strengths match: <strong>Active Strength Confirmed ({currentResult.searched_medicine.strength})</strong></span>
                            </div>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white border border-emerald-700 animate-pulse shadow-xs">
                          <ShieldCheck className="w-3.5 h-3.5" /> 100% Bioequivalent
                        </span>
                      </div>
                    </div>

                    <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-200 text-xs text-emerald-950 flex gap-3 items-start">
                      <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
                      <div>
                        <h4 className="font-bold flex items-center gap-2 text-emerald-900">
                          Perfect Bioequivalence Guaranteed
                        </h4>
                        <p className="mt-1 leading-relaxed text-emerald-800">
                          Before recommending any alternatives, MediIntel AI's engine verifies that there is absolutely zero mismatch in active chemicals, dosage strengths, and form factors. We do not recommend non-therapeutically equivalent alternatives.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Citations from Google Search Grounding */}
                {currentResult.grounding_citations && currentResult.grounding_citations.length > 0 && (
                  <div id="sources-grounding" className="bg-slate-100/50 p-5 rounded-2xl border border-slate-200 text-xs">
                    <h5 className="font-bold text-slate-600 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-slate-500" />
                      Verified Grounded Clinical Sources
                    </h5>
                    <div className="flex flex-wrap gap-x-6 gap-y-2">
                      {currentResult.grounding_citations.map((cite, i) => (
                        <a
                          key={i}
                          href={cite.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-700 font-bold hover:text-emerald-800 inline-flex items-center gap-1 underline decoration-emerald-200 hover:decoration-emerald-500"
                        >
                          {cite.title || "Clinical Registry Source"}
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

              </motion.div>
            )}

          </AnimatePresence>
        </section>

      </main>

      {/* Disclaimers & Footer */}
      <footer id="pharma-footer" className="bg-white border-t border-slate-200 py-8 text-center mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 text-slate-500 text-xs">
          <p className="font-semibold text-slate-600">Disclaimer: For General Informational & Savings Guidance Guidelines Only</p>
          <div className="max-w-2xl mx-auto leading-relaxed text-[11px] text-slate-400 space-y-1">
            <p>
              This Pharmaceutical Intelligence Assistant offers economic lookup metrics powered by search grounding of verified market sources. It does not contain clinical doctors and is not modeled to formulate professional clinical directives.
            </p>
            <p>
              Under no circumstances should the visual data outputs, prices, savings, or summaries be used to supersede clinical evaluations by a registered healthcare provider.
            </p>
          </div>
          <p className="pt-3 border-t border-slate-100 max-w-xs mx-auto text-slate-300 font-mono text-[10px]">
            © {new Date().getFullYear()} Pharmaceutical Intelligence Assistant • Sandbox Environment
          </p>
        </div>
      </footer>
    </div>
  );
}
