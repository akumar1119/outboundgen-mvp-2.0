// src/components/HistorySidebar.jsx
import React, { useState, useEffect } from 'react';
import { Clock, Star, Trash2, Search, Building2, Plus, Settings, Menu, X, Edit } from 'lucide-react';
import { Button } from './ui/button.jsx';

const HistorySidebar = ({ 
  historyItems = [], 
  onLoadResearch, 
  onDeleteItem,
  onToggleSave,
  onRenameItem,
  isOpen,
  onNewResearch,
  onOpenSettings,
  onToggle
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);

  useEffect(() => {
    let filtered = historyItems;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.researchData?.businessContext?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.researchData?.researchPriority?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.researchData?.fullData?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by timestamp (newest first)
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    setFilteredItems(filtered);
  }, [historyItems, searchTerm]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  const handleLoadResearch = (item) => {
    onLoadResearch(item);
  };

  if (!isOpen) {
  // Floating toggle button when sidebar is closed
  return (
    <>
      <button
        onClick={onToggle}
        className="fixed left-4 top-4 z-20 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 p-3 flex items-center justify-center"
        title="Research History"
      >
        <Menu className="w-5 h-5" />
      </button>
      {/* Settings button when sidebar is collapsed */}
      <button
        onClick={onOpenSettings}
        className="fixed left-4 bottom-4 z-20 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 p-3 flex items-center justify-center"
        title="Set Criteria"
      >
        <Settings className="w-5 h-5" />
      </button>
    </>
  );
}

  return (
    <div className="w-80 bg-[#1A1A1A] border-r border-white/10 flex flex-col h-screen fixed left-0 top-0 z-30">
      {/* Header */}
      <div className="p-4 border-b border-white/10 bg-[#1A1A1A]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-white">Research History</h2>
          <button
            onClick={onToggle}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 p-2 h-8 w-8 flex items-center justify-center"
            title="Hide History"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <button
          onClick={onNewResearch}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 p-3 flex items-center justify-center"
          title="New Research"
        >
          <Plus className="w-5 h-5" />
        </button>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#0E0E0E] border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-white placeholder-gray-400 transition-all text-sm"
          />
        </div>
      </div>

      {/* History Items */}
      <div className="flex-1 overflow-y-auto bg-[#1A1A1A]">
        {filteredItems.length === 0 ? (
          <div className="p-6 text-center text-gray-400">
            <Building2 className="w-8 h-8 mx-auto mb-3 text-gray-600" />
            <p className="text-sm">
              {searchTerm ? 'No matching research found' : 'No research history yet'}
            </p>
            <p className="text-xs mt-1">
              {searchTerm ? 'Try a different search term' : 'Start researching to see history here'}
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {filteredItems.map((item, index) => {
              // Create a truly unique key that combines multiple factors to prevent duplicates
              const uniqueKey = item.id ||
                `${item.companyName}_${item.timestamp}_${index}_${Math.random().toString(36).substr(2, 5)}`;

              // Fallback key generation if id is missing or invalid
              const safeKey = typeof uniqueKey === 'string' && uniqueKey.length > 0
                ? uniqueKey
                : `fallback_${index}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

              return (
                <HistoryItem
                  key={safeKey}
                  item={item}
                  onLoad={() => handleLoadResearch(item)}
                  onDelete={() => onDeleteItem(item.id)}
                  onToggleSave={() => onToggleSave(item.id)}
                  onRename={onRenameItem}
                  formatDate={formatDate}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-white/10 bg-[#1A1A1A]">
        <button
          onClick={onOpenSettings}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 p-3 flex items-center justify-center"
          title="Set Criteria"
        >
          <Settings className="w-5 h-5 mr-2" />
          <span className="text-sm font-medium">Set Criteria</span>
        </button>
      </div>
    </div>
  );
};

// Individual History Item Component
const HistoryItem = ({ item, onLoad, onDelete, onToggleSave, onRename, formatDate }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');

  const handleStartRename = (e) => {
    e.stopPropagation();
    setNewCompanyName(item.companyName);
    setIsRenaming(true);
  };

  const handleSaveRename = (e) => {
    e.stopPropagation();
    if (newCompanyName.trim() && newCompanyName.trim() !== item.companyName) {
      onRename(item.id, newCompanyName.trim());
    }
    setIsRenaming(false);
  };

  const handleCancelRename = (e) => {
    e.stopPropagation();
    setIsRenaming(false);
    setNewCompanyName('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSaveRename(e);
    } else if (e.key === 'Escape') {
      handleCancelRename(e);
    }
  };

  return (
    <div 
      className="group relative p-3 hover:bg-white/5 rounded-lg cursor-pointer transition-colors"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onLoad}
    >
      <div className="flex items-start gap-3">
        {/* Company Icon */}
        <div className="flex-shrink-0 w-8 h-8 bg-blue-600/20 rounded-lg flex items-center justify-center">
          <Building2 className="w-4 h-4 text-blue-400" />
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            {isRenaming ? (
              <div className="flex items-center gap-2 flex-1">
                <input
                  type="text"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoFocus
                  className="flex-1 px-2 py-1 bg-[#0E0E0E] border border-white/20 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="Company name..."
                />
                <button
                  onClick={handleSaveRename}
                  className="p-1 text-green-400 hover:text-green-300 hover:bg-green-400/10 rounded transition-colors"
                  title="Save"
                >
                  <Star className="w-3 h-3" />
                </button>
                <button
                  onClick={handleCancelRename}
                  className="p-1 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors"
                  title="Cancel"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <>
                <h4 className="font-medium text-white text-sm truncate">
                  {item.companyName}
                </h4>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">
                    {formatDate(item.timestamp)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave();
                    }}
                    className={`p-1 rounded transition-colors ${
                      item.isSaved 
                        ? 'text-yellow-400 hover:bg-yellow-400/10' 
                        : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    <Star className={`w-3 h-3 ${item.isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </>
            )}
          </div>
          
          {/* Preview */}
          <div className="text-xs text-gray-400 overflow-hidden">
            <div className="line-clamp-2">
              {item.researchData?.businessContext ||
               item.researchData?.fullData?.substring(0, 100) + (item.researchData?.fullData?.length > 100 ? '...' : '') ||
               item.researchData?.researchPriority ||
               (item.generatedContent && Object.keys(item.generatedContent).length > 0 ? 'Content available' : 'No preview available')}
            </div>
          </div>
          
          {/* Type indicator */}
          <div className="flex items-center gap-2 mt-1">
            {item.generationMode && (
              <span className={`text-xs px-2 py-1 rounded-full ${
                item.generationMode === 'Cadence'
                  ? 'bg-purple-500/20 text-purple-400'
                  : 'bg-blue-500/20 text-blue-400'
              }`}>
                {item.generationMode}
              </span>
            )}
            {isHovered && (
              <>
                <button
                  onClick={handleStartRename}
                  className="text-xs text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 px-1 py-0.5 rounded transition-colors"
                >
                  Rename
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="text-xs text-red-400 hover:text-red-300 hover:bg-red-400/10 px-1 py-0.5 rounded transition-colors"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistorySidebar;