// src/components/PersonaEditor.jsx (fixed version)
import React from 'react';
import { useUserPersona } from '../context/AppContext';
import { Input } from './ui/input';
import { Label } from './ui/label';

const PersonaEditor = ({ userPersona: userPersonaProp, updateUserPersona: updateUserPersonaProp }) => {
  // Try to get userPersona from context hook first
  const contextResult = useUserPersona();
  const contextUserPersona = contextResult?.userPersona;
  const contextUpdateUserPersona = contextResult?.updateUserPersona;
  
  // Use props if available, otherwise fall back to context
  const userPersona = userPersonaProp || contextUserPersona;
  const updateUserPersona = updateUserPersonaProp || contextUpdateUserPersona;
  
  // Handle input changes with comprehensive null checks
  const handleChange = (field, value) => {
    if (updateUserPersona && typeof updateUserPersona === 'function') {
      // If userPersona exists, update it
      if (userPersona) {
        updateUserPersona({
          ...userPersona,
          [field]: value
        });
      } else {
        // If userPersona doesn't exist, create a new one
        updateUserPersona({
          [field]: value
        });
      }
    }
  };
  
  // If userPersona is not available, show a loading state or empty form
  if (!userPersona) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">User Persona</h3>
        <div className="text-sm text-gray-400">Loading user persona...</div>
        
        {/* Show empty form fields while loading */}
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value=""
              onChange={() => {}}
              placeholder="Your name"
              disabled
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Input
              id="role"
              value=""
              onChange={() => {}}
              placeholder="Your role"
              disabled
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              value=""
              onChange={() => {}}
              placeholder="Your company"
              disabled
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">User Persona</h3>
      
      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={userPersona.name || ''}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Your name"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Input
            id="role"
            value={userPersona.role || ''}
            onChange={(e) => handleChange('role', e.target.value)}
            placeholder="Your role"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="company">Company</Label>
          <Input
            id="company"
            value={userPersona.company || ''}
            onChange={(e) => handleChange('company', e.target.value)}
            placeholder="Your company"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="product">Product</Label>
          <Input
            id="product"
            value={userPersona.product || ''}
            onChange={(e) => handleChange('product', e.target.value)}
            placeholder="Your product"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="targetAudience">Target Audience</Label>
          <Input
            id="targetAudience"
            value={userPersona.targetAudience || ''}
            onChange={(e) => handleChange('targetAudience', e.target.value)}
            placeholder="Target audience"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="targetPersona">Target Persona</Label>
          <Input
            id="targetPersona"
            value={userPersona.targetPersona || ''}
            onChange={(e) => handleChange('targetPersona', e.target.value)}
            placeholder="C-level, VP IT, Director, etc."
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="valueProp">Value Proposition</Label>
          <Input
            id="valueProp"
            value={userPersona.valueProp || ''}
            onChange={(e) => handleChange('valueProp', e.target.value)}
            placeholder="Value proposition"
          />
        </div>
      </div>
    </div>
  );
};

export default PersonaEditor;