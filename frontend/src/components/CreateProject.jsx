import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Key } from 'lucide-react';
import axios from 'axios';

const CreateProject = ({ isOpen, onClose, onSuccess, organizationId }) => {
  const [apiKey, setApiKey] = useState(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/projects',
        { ...data, organization: organizationId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setApiKey(response.data.data.project.apiKey);
      if (onSuccess) onSuccess();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to create project');
    }
  };

  const handleClose = () => {
    setApiKey(null);
    reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-[formFadeIn_0.3s_ease-out]">
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {apiKey ? 'Project Created!' : 'Create New Project'}
          </h2>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {apiKey ? (
            <div className="space-y-4">
              <div className="bg-green-50 text-green-800 p-4 rounded-lg border border-green-200 text-sm">
                Your project has been created successfully. Please copy your API key now. You will need it to send logs.
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">API Key</label>
                <div className="flex items-center gap-2 bg-slate-100 p-3 rounded-lg border border-slate-200">
                  <Key className="h-4 w-4 text-slate-500" />
                  <code className="text-sm text-slate-800 font-mono flex-1 break-all">{apiKey}</code>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-full mt-6 bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Project Name</label>
                <input
                  {...register('name', { required: 'Project name is required', minLength: { value: 2, message: 'Must be at least 2 characters' } })}
                  type="text"
                  placeholder="e.g. Production API"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateProject;
