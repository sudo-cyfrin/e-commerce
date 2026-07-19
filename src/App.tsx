import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Cpu, Database, FolderGit2, BookOpen, Layers, 
  HelpCircle, Sparkles, ExternalLink, RefreshCw, Terminal, 
  ArrowRight, ShieldCheck, Heart, UploadCloud, AlertCircle
} from 'lucide-react';

import { BIData } from './utils/dataGenerator';
import PowerBiEmulator from './components/PowerBiEmulator';
import EtlRunner from './components/EtlRunner';
import SqlWorkspace from './components/SqlWorkspace';
import DataExplorer from './components/DataExplorer';
import CodeExporter from './components/CodeExporter';
import ProjectDocs from './components/ProjectDocs';
import UploadWorkspace from './components/UploadWorkspace';

type AppTab = 'powerbi' | 'etl' | 'upload' | 'sql' | 'explorer' | 'repo' | 'docs';

const BLANK_BI_DATA: BIData = {
  customers: [],
  products: [],
  orders: [],
  inventories: [],
  campaigns: [],
  suppliers: [],
  payments: [],
  returns: [],
  meta: {
    totalRecordsSimulated: 0,
    rawSizeMB: 0,
    processedSizeMB: 0,
    etlRuntimeSec: 0
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('powerbi');
  const [biData, setBiData] = useState<BIData>(BLANK_BI_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState<number>(0);

  const fetchBiData = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/bi-data');
      if (!response.ok) {
        throw new Error('API server failed to respond with operational BI data.');
      }
      const data = await response.json();
      setBiData(data);
    } catch (err: any) {
      console.error('[DML ENGINE] Failed to stream BI database metrics:', err);
      setErrorMessage(err.message || 'Stream connection interrupted.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBiData();
  }, []);

  // Re-generate fresh dynamic datasets by triggering API refresh
  const handleRefreshData = async (customData?: Partial<BIData>) => {
    if (customData) {
      setBiData(prev => ({
        ...prev,
        ...customData
      }));
      setRefreshCount(prev => prev + 1);
    } else {
      await fetchBiData();
      setRefreshCount(prev => prev + 1);
    }
  };

  // Clear all data locally to restore blank slate
  const handleClearData = () => {
    setBiData(BLANK_BI_DATA);
    setRefreshCount(prev => prev + 1);
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 font-sans text-slate-900 overflow-hidden animate-fade-in" id="app-root">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-slate-900 flex flex-col shrink-0 shadow-lg">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center shadow-md">
            <div className="w-4 h-4 border-2 border-white"></div>
          </div>
          <span className="text-white font-bold tracking-tight">STRATUS BI</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-1.5 mt-4">
          <button
            onClick={() => setActiveTab('powerbi')}
            className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'powerbi'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-yellow-400 shrink-0" />
            <span>Power BI Emulator</span>
          </button>

          <button
            onClick={() => setActiveTab('etl')}
            className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'etl'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4 text-blue-400 shrink-0" />
            <span>Python ETL Runner</span>
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'upload'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <UploadCloud className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Upload Data</span>
          </button>

          <button
            onClick={() => setActiveTab('sql')}
            className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'sql'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Database className="w-4 h-4 text-sky-400 shrink-0" />
            <span>PostgreSQL Terminal</span>
          </button>

          <button
            onClick={() => setActiveTab('explorer')}
            className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'explorer'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Data Lake Explorer</span>
          </button>

          <button
            onClick={() => setActiveTab('repo')}
            className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'repo'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FolderGit2 className="w-4 h-4 text-purple-400 shrink-0" />
            <span>Code Repository</span>
          </button>

          <button
            onClick={() => setActiveTab('docs')}
            className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'docs'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Architecture Wiki</span>
          </button>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-850">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white uppercase shadow-sm">AD</div>
            <div>
              <p className="text-xs font-semibold text-white">Admin User</p>
              <p className="text-[10px] text-slate-500">AWS RDS Connection: OK</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN VIEW STAGE */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-md sm:text-lg font-bold text-slate-800">
                E-Commerce Operations Suite
              </h1>
              {refreshCount > 0 && (
                <span className="text-[10px] text-green-600 font-mono font-bold flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                  <RefreshCw className="w-3 h-3 animate-spin" /> Staging synced!
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium">Last Refreshed: 2 mins ago via Azure Data Factory</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-600">Total Rows:</span>
              <span className="text-xs text-slate-800 font-mono">
                {biData.meta.totalRecordsSimulated.toLocaleString()}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-600">S3 Lake:</span>
              <span className="text-xs text-slate-800 font-mono">
                {biData.meta.rawSizeMB > 0 ? `${biData.meta.rawSizeMB} MB` : '0 MB'}
              </span>
            </div>
            {biData.orders.length > 0 ? (
              <button 
                onClick={handleClearData}
                className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                Clear Database
              </button>
            ) : (
              <button 
                onClick={handleRefreshData}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Load Demo Data
              </button>
            )}
          </div>
        </header>

        {/* WORKSPACE CENTRAL VIEW STAGE */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-50">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-800">Streaming BI Dataset...</h3>
                <p className="text-xs text-slate-500">Querying live PostgreSQL RDS warehouse / AWS S3 storage streams</p>
              </div>
            </div>
          ) : errorMessage ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-6 max-w-md mx-auto">
              <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center text-rose-600 border border-rose-200">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-800">Connection Failed</h3>
                <p className="text-xs text-slate-500">{errorMessage}</p>
              </div>
              <button
                onClick={() => fetchBiData()}
                className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-xs cursor-pointer transition-all"
              >
                Retry Stream Connection
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'powerbi' && (
                <div className="flex flex-col gap-6">
                  {/* Quick explanatory banner */}
                  <div className="bg-white p-4.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                    <div className="flex items-start gap-3 text-xs leading-relaxed max-w-2xl text-slate-600">
                      <BarChart3 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-900">Power BI Service Report Embed Sandbox</span>
                        <p className="mt-0.5 text-slate-500">
                          Interact with our live operational e-commerce reports, dynamically filtered by region, date range, or category. Data is synchronized directly with your SQL data warehouse through DirectQuery connections.
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-indigo-600 border border-indigo-200 bg-indigo-50 px-2.5 py-1 rounded">
                      Interactive Model Embed
                    </span>
                  </div>

                  <PowerBiEmulator biData={biData} onLoadDemoData={handleRefreshData} />
                </div>
              )}

              {activeTab === 'etl' && (
                <EtlRunner biData={biData} onRefreshData={handleRefreshData} />
              )}

              {activeTab === 'upload' && (
                <UploadWorkspace biData={biData} onRefreshData={handleRefreshData} />
              )}

              {activeTab === 'sql' && (
                <SqlWorkspace biData={biData} />
              )}

              {activeTab === 'explorer' && (
                <div className="flex flex-col gap-5">
                  <div className="bg-white p-4.5 rounded-xl border border-slate-200 text-xs text-slate-600 shadow-sm">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                      <ShieldCheck className="w-4 h-4 text-indigo-600" /> Operational Data Lake Catalog Explorer
                    </span>
                    Search and browse raw transactional staging variables ingested into dimensional structures.
                  </div>
                  <DataExplorer biData={biData} />
                </div>
              )}

              {activeTab === 'repo' && (
                <div className="flex flex-col gap-5">
                  <div className="bg-white p-4.5 rounded-xl border border-slate-200 text-xs text-slate-600 shadow-sm">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                      <FolderGit2 className="w-4 h-4 text-indigo-600" /> Enterprise Repository & Pipeline Code Scripts
                    </span>
                    Download and integrate fully functional Python ETL, Postgres schemas, DDL scripts, and deployment Docker configurations into your BI portfolio.
                  </div>
                  <CodeExporter />
                </div>
              )}

              {activeTab === 'docs' && (
                <ProjectDocs />
              )}
            </>
          )}
        </div>

        {/* FOOTER */}
        <footer className="bg-white border-t border-slate-200 text-center py-3.5 px-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
          <div>
            <span>Design Concept & BI Architecture © 2026. Built with React & Tailwind CSS.</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
            <span>Enterprise Grade BI Portfolio Tool</span>
            <Heart className="w-3 h-3 text-rose-500 fill-current animate-pulse" />
          </div>
        </footer>

      </main>

    </div>
  );
}
