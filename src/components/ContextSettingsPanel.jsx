import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card.jsx';
import { Button } from '../ui/button.jsx';
import { Input } from '../ui/input.jsx';
import { Badge } from '../ui/badge.jsx';
import { Separator } from '../ui/separator.jsx';
import { useUserPersona } from '../context/UserPersonaContext';
import { Save, User, Package, Target, MessageSquare } from 'lucide-react';

const ContextSettingsPanel = () => {
  const { userPersona, updateUserPersona, saveUserPersona } = useUserPersona();
  const [localPersona, setLocalPersona] = useState(userPersona);
  const [isEditing, setIsEditing] = useState(false);

  const handleFieldChange = (field, value) => {
    setLocalPersona(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    saveUserPersona(localPersona);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setLocalPersona(userPersona);
    setIsEditing(false);
  };

  const toneOptions = [
    { value: "consultative", label: "Consultative", description: "Advisory and helpful" },
    { value: "direct", label: "Direct", description: "Straight to the point" },
    { value: "conversational", label: "Conversational", label: "Friendly and approachable" },
    { value: "formal", label: "Formal", description: "Professional and respectful" },
    { value: "mandate-driven", label: "Mandate-Driven", description: "Authoritative and decisive" }
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="text-purple-600" size={20} />
          User Persona Settings
        </CardTitle>
        <p className="text-sm text-gray-600">
          Configure your persona for personalized outreach
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Role Field */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <User size={16} className="text-blue-600" />
            <label className="text-sm font-medium text-gray-700">Your Role</label>
          </div>
          {isEditing ? (
            <Input
              value={localPersona.role}
              onChange={(e) => handleFieldChange('role', e.target.value)}
              className="w-full"
              placeholder="Your role..."
            />
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
              <p className="text-gray-800">{localPersona.role}</p>
            </div>
          )}
        </div>

        {/* Product Field */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Package size={16} className="text-green-600" />
            <label className="text-sm font-medium text-gray-700">Product/Service</label>
          </div>
          {isEditing ? (
            <Input
              value={localPersona.product}
              onChange={(e) => handleFieldChange('product', e.target.value)}
              className="w-full"
              placeholder="Product or service you represent..."
            />
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
              <p className="text-gray-800">{localPersona.product}</p>
            </div>
          )}
        </div>

        {/* Target Persona Field */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Target size={16} className="text-yellow-600" />
            <label className="text-sm font-medium text-gray-700">Target Persona</label>
          </div>
          {isEditing ? (
            <Input
              value={localPersona.targetPersona}
              onChange={(e) => handleFieldChange('targetPersona', e.target.value)}
              className="w-full"
              placeholder="Your target audience..."
            />
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
              <p className="text-gray-800">{localPersona.targetPersona}</p>
            </div>
          )}
        </div>

        {/* Tone Field */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare size={16} className="text-purple-600" />
            <label className="text-sm font-medium text-gray-700">Tone/Approach</label>
          </div>
          {isEditing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {toneOptions.map((tone) => (
                <div
                  key={tone.value}
                  onClick={() => handleFieldChange('tone', tone.value)}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    localPersona.tone === tone.value
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{tone.label}</span>
                    {localPersona.tone === tone.value && (
                      <Badge variant="default" className="text-xs">Selected</Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-600">{tone.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
              <p className="text-gray-800 capitalize">{localPersona.tone}</p>
            </div>
          )}
        </div>

        <Separator />

        {/* Action Buttons */}
        <div className="flex justify-between">
          <div>
            {isEditing ? (
              <div className="flex gap-2">
                <Button onClick={handleCancel} variant="outline">
                  Cancel
                </Button>
                <Button onClick={handleSave} className="bg-purple-600 hover:bg-purple-700">
                  <Save size={16} className="mr-2" />
                  Save
                </Button>
              </div>
            ) : (
              <Button onClick={() => setIsEditing(true)} variant="outline">
                Edit Settings
              </Button>
            )}
          </div>
          <Button 
            onClick={handleSave} 
            className="bg-green-600 hover:bg-green-700"
          >
            Save & Use in Prompts
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ContextSettingsPanel;