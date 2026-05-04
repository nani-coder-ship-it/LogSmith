import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Activity, Database, Key } from 'lucide-react';
import LogStream from '../components/LogStream';
import LogTable from '../components/LogTable';
import LogFilters from '../components/LogFilters';

const ProjectView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [activeTab, setActiveTab] = useState('historical'); // 'historical' or 'live'
  
  // Historical Logs State
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ level: 'all' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch Project Details
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5000/api/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProject(res.data.data.project);
      } catch (error) {
        console.error('Error fetching project:', error);
        navigate('/dashboard');
      }
    };
    fetchProject();
  }, [id, navigate]);

  // Fetch Historical Logs
  useEffect(() => {
    if (activeTab !== 'historical') return;
    
    const fetchLogs = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        const queryParams = new URLSearchParams({
          page,
          limit: 20,
          ...(filters.level !== 'all' && { level: filters.level })
        }).toString();

        const res = await axios.get(`http://localhost:5000/api/logs/${id}?${queryParams}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setLogs(res.data.data.logs);
        setTotalPages(res.data.data.pages);
      } catch (error) {
        console.error('Error fetching logs:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchLogs();
  }, [id, activeTab, filters, page]);

  if (!project) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading project...</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm z-10 sticky top-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="p-2 -ml-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-800">{project.name}</h1>
              <p className="text-xs text-slate-500 mt-0.5">Project ID: {project._id}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <Key className="h-4 w-4 text-slate-500" />
              <code className="text-xs font-mono text-slate-700">{project.apiKey}</code>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Tabs */}
          <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-xl w-fit border border-slate-200">
            <button
              onClick={() => setActiveTab('historical')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'historical' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Database className="h-4 w-4" />
              Historical Logs
            </button>
            <button
              onClick={() => setActiveTab('live')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'live' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Activity className="h-4 w-4" />
              Live Stream
            </button>
          </div>

          {/* Tab Content */}
          <div className="h-[calc(100vh-220px)] min-h-[500px]">
            {activeTab === 'historical' ? (
              <div className="h-full flex flex-col">
                <LogFilters filters={filters} setFilters={(newFilters) => { setFilters(newFilters); setPage(1); }} />
                <div className="flex-1 overflow-hidden flex flex-col">
                  <LogTable logs={logs} isLoading={isLoading} page={page} totalPages={totalPages} setPage={setPage} />
                </div>
              </div>
            ) : (
              <LogStream projectId={id} />
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default ProjectView;
