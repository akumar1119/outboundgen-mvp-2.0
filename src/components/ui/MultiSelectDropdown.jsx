// src/components/ui/MultiSelectDropdown.jsx
import React, { useState } from 'react';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator } from './command.jsx';
import { Badge } from './badge.jsx';
import { Popover, PopoverContent, PopoverTrigger } from './popover.jsx';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const MultiSelectDropdown = ({
  options = [],
  value = [],
  onChange,
  placeholder = "Select options...",
  allowCustom = true,
  disabled = false,
  className = "",
  icon: Icon = null,
  label,
  description,
  required = false
}) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [customValue, setCustomValue] = useState("");

  // Filter options based on search term
  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Ensure value is always an array
  const safeValue = Array.isArray(value) ? value : [];
  
  // Get selected option objects (ONLY options that exist in the options array)
  const selectedOptions = safeValue.map(val =>
    options.find(opt => opt.value === val)
  ).filter(Boolean); // Remove undefined values

  // Get custom values (values that don't exist in options array)
  const customValues = safeValue.filter(val =>
    !options.some(opt => opt.value === val)
  );

  const handleSelectOption = (optionValue) => {
    const newValue = safeValue.includes(optionValue)
      ? safeValue.filter(v => v !== optionValue)
      : [...safeValue, optionValue];
    onChange(newValue);
  };

  const handleAddCustom = () => {
    const trimmedValue = customValue.trim();
    if (trimmedValue && !safeValue.includes(trimmedValue)) {
      onChange([...safeValue, trimmedValue]);
      setCustomValue("");
      setSearchTerm("");
    }
  };

  const handleRemoveValue = (valueToRemove) => {
    onChange(safeValue.filter(v => v !== valueToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && customValue.trim()) {
      e.preventDefault();
      handleAddCustom();
    }
  };

  // Check if field has any values for active indicator
  const hasValues = safeValue.length > 0;

  return (
    <div className={cn("relative", className)}>
      {/* Active indicator dot */}
      {hasValues && (
        <div className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full z-10" />
      )}

      {/* Label and description */}
      {label && (
        <div className="mb-2">
          <label className={cn(
            "text-sm font-medium flex items-center gap-2",
            required ? "text-white" : "text-gray-400"
          )}>
            {Icon && <Icon className="w-4 h-4 text-cyan-500" />}
            {label}
            {required && <span className="text-red-400">*</span>}
          </label>
          {description && (
            <p className="text-xs text-gray-400 mt-1">{description}</p>
          )}
        </div>
      )}

      {/* Trigger */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            onClick={() => setOpen(!open)}
            className="inline-flex items-center justify-between w-full rounded-md border border-white/10 bg-[#252525] px-3 py-2 text-sm text-gray-200 hover:bg-[#2A2A2A] hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed min-h-[2.5rem]"
          >
            <div className="flex flex-wrap gap-1 flex-1 min-h-[2.5rem] items-center">
              {selectedOptions.length === 0 && customValues.length === 0 ? (
                <span className="text-gray-400">{placeholder}</span>
              ) : (
                <>
                  {selectedOptions.map((option) => (
                    <Badge
                      key={option.value}
                      variant="default"
                      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:ring-offset-2 border-transparent bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    >
                      {option.label}
                      <div
                        className="ml-1 hover:text-cyan-100 cursor-pointer rounded-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
                        tabIndex={0}
                        role="button"
                        aria-label={`Remove ${option.label}`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemoveValue(option.value);
                          }
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveValue(option.value);
                        }}
                      >
                        <X className="w-3 h-3" />
                      </div>
                    </Badge>
                  ))}
                  {customValues.map((customVal) => (
                    <Badge
                      key={customVal}
                      variant="default"
                      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:ring-offset-2 border-transparent bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    >
                      {customVal}
                      <div
                        className="ml-1 hover:text-cyan-100 cursor-pointer rounded-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
                        tabIndex={0}
                        role="button"
                        aria-label={`Remove ${customVal}`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemoveValue(customVal);
                          }
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveValue(customVal);
                        }}
                      >
                        <X className="w-3 h-3" />
                      </div>
                    </Badge>
                  ))}
                </>
              )}
            </div>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="relative z-50 min-w-[8rem] overflow-visible rounded-md border border-white/10 bg-[#1A1A1A] text-gray-200 shadow-lg w-[calc(100vw-2rem)] max-w-md p-0">
          <Command className="bg-transparent pt-1">
            <CommandInput
              placeholder="Search options..."
              value={searchTerm}
              onValueChange={setSearchTerm}
              className="h-10 border-b border-white/20 bg-transparent text-white placeholder:text-gray-400 px-3 py-2.5"
            />
            <CommandList className="max-h-64">
              <CommandEmpty className="py-6 text-center text-sm text-gray-400">
                No options found.
              </CommandEmpty>
              <CommandGroup heading="Options" className="text-gray-400 text-xs">
                {filteredOptions.map((option) => {
                  const isSelected = safeValue.includes(option.value);
                  return (
                    <CommandItem
                      key={option.value}
                      onSelect={() => handleSelectOption(option.value)}
                      className="text-gray-200 hover:bg-[#2A2A2A] hover:text-white cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span>{option.label}</span>
                        {isSelected && (
                          <Check className="h-4 w-4 text-cyan-400" />
                        )}
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
              
              {allowCustom && (
                <>
                  <CommandSeparator className="my-1 border-white/10" />
                  <CommandGroup heading="Add Custom" className="text-gray-400 text-xs">
                    <div className="flex items-center gap-2 p-2">
                      <input
                        type="text"
                        value={customValue}
                        onChange={(e) => setCustomValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type custom value..."
                        className="flex h-9 w-full rounded-md border border-white/10 bg-[#1A1A1A] px-3 py-1 text-sm text-white placeholder:text-gray-400 shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-50 flex-1 h-8 px-2 bg-[#252525] border border-white/10 rounded text-white placeholder:text-gray-400 text-sm focus:outline-none focus:border-cyan-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustom}
                        disabled={!customValue.trim() || safeValue.includes(customValue.trim())}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 border border-cyan-500/30 h-8 px-3"
                      >
                        Add
                      </button>
                    </div>
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default MultiSelectDropdown;