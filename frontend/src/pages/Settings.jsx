import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Key, RefreshCw, Trash2, User } from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRotating, setIsRotating] = useState(false);

  useEffect(() => {
    const fetchSettingsData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return navigate('/login');

        // Fetch User
        const userRes = await axios.get('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(userRes.data.data.user);
        
        // Fetch Projects
        const orgId = userRes.data.data.user.defaultOrganization;
        if (orgId) {
          const projRes = await axios.get(`http://localhost:5000/api/projects/org/${orgId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setProjects(projRes.data.data.projects);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettingsData();
  }, [navigate]);

  const handleRotateKey = async (projectId) => {
    if (!window.confirm('Are you sure you want to rotate this API key? The old key will immediately stop working.')) return;
    
    setIsRotating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`http://localhost:5000/api/projects/${projectId}/rotate-key`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setProjects(projects.map(p => p._id === projectId ? res.data.data.project : p));
      alert('API key rotated successfully');
    } catch (error) {
      alert('Failed to rotate key');
    } finally {
      setIsRotating(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you absolutely sure you want to delete this project? This action cannot be undone and all logs will be lost.')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setProjects(projects.filter(p => p._id !== projectId));
    } catch (error) {
      alert('Failed to delete project');
    }
  };

  if (isLoading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading settings...</div>;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
            <p className="text-slate-500 text-sm mt-1">Manage your account and project configurations.</p>
          </div>
        </div>

        {/* Account Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center gap-3">
            <div className="bg-indigo-100 p-2 rounded-lg">
              <User className="h-5 w-5 text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">Account Profile</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-500 mb-1">Name</label>
                <div className="text-slate-900 font-medium">{user?.name}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-500 mb-1">Email</label>
                <div className="text-slate-900 font-medium">{user?.email}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-500 mb-1">Organization ID</label>
                <div className="text-slate-900 font-mono text-sm bg-slate-50 p-2 rounded border border-slate-100">{user?.defaultOrganization}</div>
              </div>
            </div>
          </div>
        </section>

        {/* API Keys & Projects Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center gap-3">
            <div className="bg-emerald-100 p-2 rounded-lg">
              <Key className="h-5 w-5 text-emerald-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">API Keys & Projects</h2>
          </div>
          <div className="p-6">
            <p className="text-sm text-slate-500 mb-6">These keys allow your applications to send logs to LogSmith. Keep them secure.</p>
            
            <div className="space-y-4">
              {projects.map(project => (
                <div key={project._id} className="border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                      {project.name}
                    </h3>
                    <div className="mt-2 flex items-center gap-2">
                      <code className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded border border-slate-200 text-xs font-mono break-all">
                        {project.apiKey}
                      </code>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 shrink-0">
                    <button 
                      onClick={() => handleRotateKey(project._id)}
                      disabled={isRotating}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-sm font-medium rounded-md transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRotating ? 'animate-spin' : ''}`} />
                      Rotate Key
                    </button>
                    <button 
                      onClick={() => handleDeleteProject(project._id)}
                      className="flex items-center justify-center p-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 rounded-md transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              
              {projects.length === 0 && (
                <div className="text-center p-6 bg-slate-50 rounded-lg border border-slate-200 border-dashed">
                  <p className="text-slate-500">No projects found.</p>
                </div>
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default Settings;
