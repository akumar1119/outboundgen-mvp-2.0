// src/components/UserProfile.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useAppContext } from '../context/AppContext.jsx';
import { useUnifiedSettingsStore } from '../stores/UnifiedSettingsStore.js';

const UserProfile = () => {
  const context = useAppContext();
  const storeSettings = useUnifiedSettingsStore((state) => state.settings);
  const updatePersona = useUnifiedSettingsStore((state) => state.updatePersona);
  const [isEditing, setIsEditing] = useState(false);
  const [localProfile, setLocalProfile] = useState({
    name: '',
    role: '',
    company: ''
  });

  useEffect(() => {
    // Load from user state first, then from localStorage if needed
    const loadProfile = () => {
      const userProfile = {
        name: context.state.user?.name || localStorage.getItem('userName') || storeSettings.persona.name || '',
        role: context.state.user?.role || localStorage.getItem('userRole') || storeSettings.persona.role || '',
        company: context.state.user?.company || localStorage.getItem('userCompany') || storeSettings.persona.company || ''
      };
      setLocalProfile(userProfile);
    };

    loadProfile();
  }, [context.state.user, storeSettings.persona.name, storeSettings.persona.role, storeSettings.persona.company]);

  const handleSave = () => {
    // Save to AppContext
    context.updateUserPersona({
      ...context.state.userPersona,
      name: localProfile.name,
      role: localProfile.role,
      company: localProfile.company
    });

    // Save to localStorage for persistence
    localStorage.setItem('userName', localProfile.name);
    localStorage.setItem('userRole', localProfile.role);
    localStorage.setItem('userCompany', localProfile.company);

    // Update unified settings store
    updatePersona({
      name: localProfile.name,
      role: localProfile.role,
      company: localProfile.company
    });

    // Update user state if it exists
    if (context.state.user) {
      context.setUser({
        ...context.state.user,
        name: localProfile.name,
        role: localProfile.role,
        company: localProfile.company
      });
    }

    setIsEditing(false);
  };

  const handleCancel = () => {
    // Revert to original values from store
    setLocalProfile({
      name: storeSettings.persona.name,
      role: storeSettings.persona.role,
      company: storeSettings.persona.company
    });
    setIsEditing(false);
  };

  const isProfileComplete = localProfile.name && localProfile.role && localProfile.company;

  if (!isEditing) {
    return (
      <div className="bg-[#252525] border border-white/10 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white font-medium">Personal Information</h3>
          <button
            onClick={() => setIsEditing(true)}
            className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors"
          >
            {isProfileComplete ? 'Edit' : 'Complete Profile'}
          </button>
        </div>
        
        {isProfileComplete ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Name:</span>
              <span className="text-white text-sm">{localProfile.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Role:</span>
              <span className="text-white text-sm">{localProfile.role}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Company:</span>
              <span className="text-white text-sm">{localProfile.company}</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="text-gray-400 text-sm mb-2">
              Complete your profile to auto-populate personal information
            </div>
            <button
              onClick={() => setIsEditing(true)}
              className="bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 border border-cyan-500/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Add Your Information
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#252525] border border-white/10 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-medium">
          {isProfileComplete ? 'Edit Profile' : 'Complete Your Profile'}
        </h3>
        <button
          onClick={handleCancel}
          className="text-gray-400 hover:text-gray-300 text-sm transition-colors"
        >
          Cancel
        </button>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Your Name *</label>
          <input
            type="text"
            value={localProfile.name}
            onChange={(e) => setLocalProfile(prev => ({ ...prev, name: e.target.value }))}
            placeholder="John Doe"
            className="w-full p-3 bg-[#1A1A1A] border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all text-white placeholder-gray-400"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Your Role *</label>
          <input
            type="text"
            value={localProfile.role}
            onChange={(e) => setLocalProfile(prev => ({ ...prev, role: e.target.value }))}
            placeholder="Sales Representative, Account Executive, etc."
            className="w-full p-3 bg-[#1A1A1A] border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all text-white placeholder-gray-400"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Your Company *</label>
          <input
            type="text"
            value={localProfile.company}
            onChange={(e) => setLocalProfile(prev => ({ ...prev, company: e.target.value }))}
            placeholder="Company Name"
            className="w-full p-3 bg-[#1A1A1A] border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all text-white placeholder-gray-400"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleCancel}
            className="flex-1 px-4 py-2 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!localProfile.name || !localProfile.role || !localProfile.company}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;