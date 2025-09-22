// src/components/ui/PersonaRoleTreeSelector.jsx
import React, { useState, useMemo } from 'react';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator } from './command.jsx';
import { Badge } from './badge.jsx';
import { Popover, PopoverContent, PopoverTrigger } from './popover.jsx';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from './collapsible.jsx';
import { Check, ChevronsUpDown, X, ChevronDown, ChevronRight, Plus, Building } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const PersonaRoleTreeSelector = ({
  value = [],
  onChange,
  placeholder = "Select target roles...",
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
  const [expandedDepartments, setExpandedDepartments] = useState(new Set());

  // Ensure value is always an array
  const safeValue = Array.isArray(value) ? value : [];

  // Department structure with roles
  const departmentStructure = [
    {
      id: 'c-level',
      name: 'C-Level Execs',
      roles: ['CEO', 'COO', 'CFO', 'CIO', 'CTO', 'CMO', 'CHRO', 'CSO', 'CRO']
    },
    {
      id: 'it',
      name: 'IT',
      roles: ['VP', 'Director', 'Manager']
    },
    {
      id: 'operations',
      name: 'Operations',
      roles: ['VP', 'Director', 'Manager']
    },
    {
      id: 'supply-chain',
      name: 'Supply Chain',
      roles: ['VP', 'Director', 'Manager']
    },
    {
      id: 'sales',
      name: 'Sales',
      roles: ['VP', 'Director', 'Manager']
    },
    {
      id: 'marketing',
      name: 'Marketing',
      roles: ['VP', 'Director', 'Manager']
    },
    {
      id: 'finance',
      name: 'Finance',
      roles: ['VP', 'Director', 'Manager']
    },
    {
      id: 'hr',
      name: 'Human Resources (HR)',
      roles: ['VP', 'Director', 'Manager']
    },
    {
      id: 'rd',
      name: 'Research & Development (R&D)',
      roles: ['VP', 'Director', 'Manager']
    },
    {
      id: 'customer-service',
      name: 'Customer Service / Support',
      roles: ['VP', 'Director', 'Manager']
    }
  ];

  // Flatten all options for filtering and checking
  const allOptions = useMemo(() => {
    return departmentStructure.flatMap(dept =>
      dept.roles.map(role => ({
        value: `${dept.id}-${role.toLowerCase().replace(/\s+/g, '-')}`,
        label: `${dept.name} - ${role}`,
        department: dept.name,
        role: role,
        departmentId: dept.id
      }))
    );
  }, []);

  // Filter options based on search term
  const filteredOptions = useMemo(() => {
    if (!searchTerm) return allOptions;

    const searchLower = searchTerm.toLowerCase();
    return allOptions.filter(option =>
      option.label.toLowerCase().includes(searchLower) ||
      option.department.toLowerCase().includes(searchLower) ||
      option.role.toLowerCase().includes(searchLower)
    );
  }, [searchTerm, allOptions]);

  // Group filtered options by department
  const groupedOptions = useMemo(() => {
    const groups = {};
    filteredOptions.forEach(option => {
      if (!groups[option.departmentId]) {
        groups[option.departmentId] = {
          department: departmentStructure.find(d => d.id === option.departmentId),
          options: []
        };
      }
      groups[option.departmentId].options.push(option);
    });
    return groups;
  }, [filteredOptions]);

  // Toggle department expansion
  const toggleDepartment = (departmentId) => {
    const newExpanded = new Set(expandedDepartments);
    if (newExpanded.has(departmentId)) {
      newExpanded.delete(departmentId);
    } else {
      newExpanded.add(departmentId);
    }
    setExpandedDepartments(newExpanded);
  };

  // Check if an option is selected
  const isSelected = (optionValue) => safeValue.includes(optionValue);

  // Handle option selection
  const handleSelectOption = (optionValue) => {
    const newValue = safeValue.includes(optionValue)
      ? safeValue.filter(v => v !== optionValue)
      : [...safeValue, optionValue];
    onChange(newValue);
  };

  // Handle custom role addition
  const handleAddCustom = () => {
    const trimmedValue = customValue.trim();
    if (trimmedValue && !safeValue.includes(trimmedValue)) {
      onChange([...safeValue, trimmedValue]);
      setCustomValue("");
      setSearchTerm("");
    }
  };

  // Handle removing a value
  const handleRemoveValue = (valueToRemove) => {
    onChange(safeValue.filter(v => v !== valueToRemove));
  };

  // Handle keyboard events for custom input
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && customValue.trim()) {
      e.preventDefault();
      handleAddCustom();
    }
  };

  // Get selected option objects for display
  const selectedOptions = useMemo(() => {
    return safeValue.map(val => {
      // Check if it's a structured option (from our tree)
      const structuredOption = allOptions.find(opt => opt.value === val);
      if (structuredOption) {
        return structuredOption;
      }
      // Otherwise it's a custom value
      return {
        value: val,
        label: val,
        isCustom: true
      };
    });
  }, [safeValue, allOptions]);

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
          <div
            className={cn(
              "flex min-h-[40px] w-full rounded-md border bg-[#1A1A1A] px-3 py-2 text-sm ring-offset-background",
              "border-white/10 text-white placeholder:text-gray-400",
              "focus-within:outline-none focus-within:ring-2 focus-within:ring-cyan-500/40 focus-within:border-cyan-500",
              disabled && "opacity-50 cursor-not-allowed",
              "cursor-pointer"
            )}
            onClick={() => !disabled && setOpen(!open)}
          >
            <div className="flex flex-wrap gap-1 flex-1">
              {selectedOptions.length === 0 ? (
                <span className="text-gray-400">{placeholder}</span>
              ) : (
                selectedOptions.map((option) => (
                  <Badge
                    key={option.value}
                    variant="default"
                    className={cn(
                      "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30",
                      "text-xs px-2 py-1 rounded-sm"
                    )}
                  >
                    {option.label}
                    <div
                      className={cn(
                        "ml-1 rounded-sm outline-none ring-offset-background cursor-pointer hover:text-cyan-100",
                        "focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
                      )}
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
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRemoveValue(option.value);
                      }}
                    >
                      <X className="h-3 w-3" />
                    </div>
                  </Badge>
                ))
              )}
            </div>
            <ChevronsUpDown className="h-4 w-4 opacity-50 ml-2" />
          </div>
        </PopoverTrigger>

        <PopoverContent
          className="w-[400px] p-0 bg-[#1A1A1A] border-white/10"
          align="start"
          side="bottom"
          sideOffset={4}
        >
          <Command className="bg-[#1A1A1A]">
            <CommandInput
              placeholder="Search departments or roles..."
              value={searchTerm}
              onValueChange={setSearchTerm}
              className="h-9 border-white/10 bg-[#252525] text-white placeholder:text-gray-400"
            />
            <CommandList>
              <CommandEmpty className="text-gray-400 py-6 text-center">
                No departments or roles found.
              </CommandEmpty>

              {/* Department Tree Structure */}
              {Object.entries(groupedOptions).map(([departmentId, group]) => (
                <div key={departmentId}>
                  <Collapsible
                    open={expandedDepartments.has(departmentId)}
                    onOpenChange={() => toggleDepartment(departmentId)}
                  >
                    <CollapsibleTrigger className="w-full">
                      <CommandItem
                        className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-[#2A2A2A] text-gray-300 hover:text-white"
                        onSelect={() => toggleDepartment(departmentId)}
                      >
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4 text-cyan-500" />
                          <span className="font-medium">{group.department.name}</span>
                        </div>
                        {expandedDepartments.has(departmentId) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </CommandItem>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <div className="pl-6 pr-2 py-1">
                        {group.options.map((option) => (
                          <CommandItem
                            key={option.value}
                            onSelect={() => handleSelectOption(option.value)}
                            className="flex items-center gap-2 px-2 py-1.5 cursor-pointer hover:bg-[#2A2A2A] text-gray-300 hover:text-white rounded-sm"
                          >
                            <Check
                              className={cn(
                                "h-4 w-4",
                                isSelected(option.value) ? "text-cyan-400" : "opacity-0"
                              )}
                            />
                            <span className="text-sm">{option.role}</span>
                          </CommandItem>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                  <CommandSeparator className="bg-white/5 my-1" />
                </div>
              ))}

              {/* Add Custom Role Section */}
              <div className="p-3 border-t border-white/10">
                <div className="flex items-center gap-2 mb-2">
                  <Plus className="h-4 w-4 text-cyan-500" />
                  <span className="text-sm font-medium text-white">Add Custom Role</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customValue}
                    onChange={(e) => setCustomValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter custom role name..."
                    className="flex-1 h-8 px-2 py-1 text-sm bg-[#252525] border border-white/10 rounded text-white placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                  <button
                    onClick={handleAddCustom}
                    disabled={!customValue.trim() || safeValue.includes(customValue.trim())}
                    className={cn(
                      "h-8 px-3 py-1 text-sm rounded-sm transition-colors",
                      customValue.trim() && !safeValue.includes(customValue.trim())
                        ? "bg-cyan-500 hover:bg-cyan-600 text-white"
                        : "bg-gray-600 text-gray-400 cursor-not-allowed"
                    )}
                  >
                    Add
                  </button>
                </div>
              </div>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default PersonaRoleTreeSelector;