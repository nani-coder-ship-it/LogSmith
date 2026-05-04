import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { LogOut, LayoutDashboard, Settings, Activity, Plus, Folder, ArrowRight } from 'lucide-react';
import Charts from '../components/Charts';
import CreateProject from '../components/CreateProject';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const userRes = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setUser(userRes.data.data.user);
      
      const orgId = userRes.data.data.user.defaultOrganization;
      if (orgId) {
        const projRes = await axios.get(`http://localhost:5000/api/projects/org/${orgId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProjects(projRes.data.data.projects);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-indigo-900 text-white flex flex-col hidden md:flex">
        <div className="p-4 flex items-center gap-3 border-b border-indigo-800">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">LogSmith</span>
        </div>

        <nav className="flex-1 p-4 space-y-1 mt-4">
          <Link to="/dashboard" className="bg-indigo-800 text-white group flex items-center px-3 py-2 text-sm font-medium rounded-md">
            <LayoutDashboard className="mr-3 h-5 w-5 text-indigo-300" />
            Dashboard
          </Link>
          <Link to="/settings" className="text-indigo-100 hover:bg-indigo-800 hover:text-white group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors">
            <Settings className="mr-3 h-5 w-5 text-indigo-300" />
            Settings
          </Link>
        </nav>

        <div className="p-4 border-t border-indigo-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-indigo-300 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-indigo-100 bg-indigo-800 hover:bg-indigo-700 rounded-md transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
          <h1 className="text-xl font-bold text-slate-800">Overview</h1>
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <div className="max-w-6xl mx-auto space-y-8">
            
            {/* Global Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-slate-500 text-sm font-medium">Total Projects</h3>
                <p className="text-3xl font-bold text-slate-800 mt-2">{projects.length}</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-slate-500 text-sm font-medium">Logs Processed (7d)</h3>
                <p className="text-3xl font-bold text-slate-800 mt-2">14,203</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-slate-500 text-sm font-medium">Active Alerts</h3>
                <p className="text-3xl font-bold text-red-600 mt-2">2</p>
              </div>
            </div>

            {/* Projects List */}
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4">Your Projects</h2>
              
              {projects.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-slate-200 text-center shadow-sm border-dashed">
                  <div className="mx-auto w-12 h-12 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mb-4">
                    <Folder className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">No projects yet</h3>
                  <p className="text-slate-500 mb-6 max-w-sm mx-auto">Create your first project to generate an API key and start streaming logs to LogSmith.</p>
                  <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors inline-flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Create First Project
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projects.map(project => (
                    <Link 
                      key={project._id} 
                      to={`/project/${project._id}`}
                      className="group bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex flex-col h-full"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          <Folder className="h-5 w-5" />
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-indigo-600 transition-colors" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-800 mb-1">{project.name}</h3>
                      <p className="text-xs text-slate-400 font-mono break-all mt-auto pt-4 border-t border-slate-100">
                        {project._id}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

          </div>
        </main>
      </div>

      {/* Create Project Modal */}
      <CreateProject 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        onSuccess={fetchData}
        organizationId={user?.defaultOrganization}
      />
    </div>
  );
};

export default Dashboard;
