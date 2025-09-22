// src/presets/PresetList.js
import React from 'react';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.jsx';
import { Play, Trash2, BookOpen } from 'lucide-react';
import { PRESET_TYPES } from './presetConstants.js';

const PresetList = ({ 
  type, 
  presets, 
  onLoad, 
  onDelete, 
  title, 
  icon: Icon 
}) => {
  if (!presets || presets.length === 0) {
    return (
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <Icon className="w-5 h-5 text-cyan-500" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400 text-center py-4">
            No saved {type.toLowerCase()} presets yet
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-[#252525] border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-white text-lg">
          <Icon className="w-5 h-5 text-cyan-500" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {presets.map((preset) => (
            <div 
              key={preset.id} 
              className="flex items-center justify-between p-3 bg-[#1A1A1A] rounded-lg border border-white/10"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <BookOpen className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <h4 className="text-white font-medium truncate">
                    {preset.name}
                  </h4>
                  <p className="text-xs text-gray-400">
                    {new Date(preset.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  onClick={() => onLoad(preset, type)}
                  className="p-2 h-auto bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
                >
                  <Play className="w-3 h-3" />
                </Button>
                <Button
                  onClick={() => onDelete(preset.id, type)}
                  className="p-2 h-auto bg-red-500/20 hover:bg-red-500/30 text-red-400 border-none"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PresetList;