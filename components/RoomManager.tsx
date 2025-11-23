import React, { useState, useEffect } from 'react';
import { WorkloadEntry, CleaningTask } from '../types';
import { TASK_DEFINITIONS, PRODUCTION_RATES } from '../constants';
import { Plus, Trash2, ClipboardList, Clock, AlertCircle, Info, Copy, MapPin } from 'lucide-react';

interface WorkloadManagerProps {
  workload: WorkloadEntry[];
  onChange: (workload: WorkloadEntry[]) => void;
}

const WorkloadManager: React.FC<WorkloadManagerProps> = ({ workload, onChange }) => {
  // Default initial state
  const [entry, setEntry] = useState<Partial<WorkloadEntry>>({
    area: 'Main Area',
    task: CleaningTask.VACUUMING,
    location: '',
    tool: '',
    variation: '',
    quantity: 0,
    quantityUnit: 'SqFt',
    hours: 0
  });

  // Helpers to get valid options based on current selection
  const validLocations = entry.task ? Object.keys(TASK_DEFINITIONS[entry.task].locations) : [];
  const validTools = (entry.task && entry.location) 
    ? Object.keys(TASK_DEFINITIONS[entry.task].locations[entry.location]?.tools || {}) 
    : [];
  const validVariations = (entry.task && entry.location && entry.tool)
    ? TASK_DEFINITIONS[entry.task].locations[entry.location].tools[entry.tool]?.variations || []
    : [];

  // Handlers for cascading selection resets
  const handleTaskChange = (task: CleaningTask) => {
    setEntry(prev => ({
      ...prev,
      task,
      location: '',
      tool: '',
      variation: '',
      quantity: 0,
      quantityUnit: 'SqFt',
      hours: 0
    }));
  };

  const handleLocationChange = (location: string) => {
    setEntry(prev => ({
      ...prev,
      location,
      tool: '',
      variation: '',
    }));
  };

  const handleToolChange = (tool: string) => {
    if (!entry.task || !entry.location) return;
    const toolDef = TASK_DEFINITIONS[entry.task].locations[entry.location].tools[tool];
    setEntry(prev => ({
      ...prev,
      tool,
      variation: toolDef.variations[0] || 'None',
      quantityUnit: toolDef.unit
    }));
  };

  // Auto-calculate hours
  useEffect(() => {
    if (entry.quantity && entry.tool) {
      // Try to find a specific rate for tool + unit context
      let rateKey = entry.tool;
      if (entry.quantityUnit === 'Units' || entry.quantityUnit === 'Fixtures') {
          rateKey = `${entry.tool}_Units`; // specific lookup
      }
      // Fallback to generic tool name or a default rate
      const rate = PRODUCTION_RATES[rateKey] || PRODUCTION_RATES[entry.tool] || (entry.quantityUnit === 'SqFt' ? 5000 : 30);
      
      const calcHours = entry.quantity / rate;
      setEntry(prev => ({ ...prev, hours: Number(calcHours.toFixed(2)) }));
    }
  }, [entry.quantity, entry.tool, entry.quantityUnit]);

  const addEntry = () => {
    if (!entry.task || !entry.location || !entry.tool || !entry.quantity || !entry.area) return;
    
    const newEntry: WorkloadEntry = {
      id: Math.random().toString(36).substr(2, 9),
      area: entry.area,
      task: entry.task,
      location: entry.location,
      tool: entry.tool,
      variation: entry.variation || 'None',
      quantity: Number(entry.quantity),
      quantityUnit: entry.quantityUnit || 'SqFt',
      hours: Number(entry.hours),
    };
    
    onChange([...workload, newEntry]);
    
    // Keep the area and task, but reset quantities for rapid entry
    setEntry(prev => ({ ...prev, quantity: 0, hours: 0 }));
  };

  const removeEntry = (id: string) => {
    onChange(workload.filter(w => w.id !== id));
  };

  const duplicateEntry = (item: WorkloadEntry) => {
    const newEntry = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
    };
    onChange([...workload, newEntry]);
  };

  const totalHours = workload.reduce((sum, w) => sum + w.hours, 0);

  // Group entries by Area
  const groupedWorkload = workload.reduce((acc, curr) => {
    const area = curr.area || 'General';
    if (!acc[area]) acc[area] = [];
    acc[area].push(curr);
    return acc;
  }, {} as Record<string, WorkloadEntry[]>);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <ClipboardList className="w-5 h-5 text-teal-600" />
        Workload Calculator (SHARP Model)
      </h3>
      
      <div className="bg-blue-50 p-5 rounded-lg mb-6 border border-blue-100 shadow-inner">
        <h4 className="text-sm font-bold text-blue-900 mb-4 flex items-center gap-2 uppercase tracking-wide">
            <Plus className="w-4 h-4" /> Add Task Combination
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-4">
            
            {/* Step 0: Area */}
            <div className="col-span-1 md:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-gray-600 mb-1.5 flex items-center gap-1">
                 <MapPin className="w-3 h-3" /> Area / Zone Name
              </label>
              <input
                type="text"
                placeholder="e.g. Lobby, 1st Floor Restrooms, Executive Offices"
                className="w-full p-2.5 border border-gray-300 rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white"
                value={entry.area || ''}
                onChange={e => setEntry({...entry, area: e.target.value})}
              />
            </div>

            {/* Step 1: Task */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">1. Task</label>
              <select
                className="w-full p-2.5 border border-gray-300 rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white"
                value={entry.task}
                onChange={e => handleTaskChange(e.target.value as CleaningTask)}
              >
                {Object.values(CleaningTask).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Step 2: Location */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">2. Location</label>
              <select
                className="w-full p-2.5 border border-gray-300 rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                value={entry.location}
                onChange={e => handleLocationChange(e.target.value)}
                disabled={!entry.task}
              >
                <option value="">Select Location</option>
                {validLocations.map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            {/* Step 3: Tool */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">3. Tool</label>
              <select
                className="w-full p-2.5 border border-gray-300 rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                value={entry.tool}
                onChange={e => handleToolChange(e.target.value)}
                disabled={!entry.location}
              >
                <option value="">Select Tool</option>
                {validTools.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Step 4: Variation */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">4. Variation</label>
              <select
                className="w-full p-2.5 border border-gray-300 rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                value={entry.variation}
                onChange={e => setEntry({...entry, variation: e.target.value})}
                disabled={!entry.tool}
              >
                <option value="">Select Variation</option>
                {validVariations.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            {/* Step 5: Quantity */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">
                5. Quantity <span className="text-gray-400 font-normal">({entry.quantityUnit})</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                className="w-full p-2.5 border border-gray-300 rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                value={entry.quantity || ''}
                onChange={e => setEntry({...entry, quantity: parseFloat(e.target.value)})}
                disabled={!entry.tool}
              />
            </div>

            {/* Step 6: Hours */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5 flex justify-between">
                <span>6. Allocated Time (Hrs)</span>
                <span className="text-xs font-normal text-teal-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Auto
                </span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full p-2.5 border border-gray-300 rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white"
                value={entry.hours || ''}
                onChange={e => setEntry({...entry, hours: parseFloat(e.target.value)})}
                disabled={!entry.quantity}
              />
            </div>
        </div>
        
        <div className="mt-6 flex justify-end">
             <button
                onClick={addEntry}
                disabled={!entry.quantity || !entry.hours || !entry.task || !entry.location || !entry.tool || !entry.area}
                className="bg-teal-600 text-white px-6 py-2.5 rounded-lg hover:bg-teal-700 transition-colors flex items-center gap-2 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add Combination
              </button>
        </div>
      </div>

      {/* Grouped Task List */}
      <div className="space-y-6">
        {workload.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
                <div className="flex flex-col items-center gap-2 text-gray-400">
                    <Info className="w-8 h-8 text-gray-300" />
                    <p>No tasks defined yet.</p>
                </div>
            </div>
        )}

        {Object.entries(groupedWorkload).map(([areaName, items]: [string, WorkloadEntry[]]) => (
            <div key={areaName} className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                <div className="bg-gray-100 px-4 py-2 flex justify-between items-center border-b border-gray-200">
                    <h4 className="font-bold text-gray-700 text-sm flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-500" /> {areaName}
                    </h4>
                    <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded-full border">
                        {items.reduce((acc, i) => acc + i.hours, 0).toFixed(2)} hrs
                    </span>
                </div>
                <table className="w-full text-sm text-left bg-white">
                    <tbody className="divide-y divide-gray-100">
                        {items.map(w => (
                        <tr key={w.id} className="hover:bg-gray-50 transition-colors group">
                            <td className="px-4 py-3 align-top w-1/3">
                                <div className="font-bold text-gray-800 text-xs">{w.task}</div>
                                <div className="text-xs text-gray-500 mt-0.5">{w.location}</div>
                            </td>
                            <td className="px-4 py-3 align-top">
                                <div className="text-gray-700 text-xs font-medium">{w.tool}</div>
                                <div className="text-xs text-gray-500 mt-0.5 italic">{w.variation}</div>
                            </td>
                            <td className="px-4 py-3 text-right align-top whitespace-nowrap">
                                <div className="font-medium text-gray-900 text-xs">{w.quantity} <span className="text-gray-500 font-normal">{w.quantityUnit}</span></div>
                            </td>
                            <td className="px-4 py-3 text-right align-top font-bold text-teal-700 w-20">
                                {w.hours.toFixed(2)}
                            </td>
                            <td className="px-2 py-3 text-right align-top w-20">
                                <div className="flex justify-end gap-1">
                                    <button 
                                        onClick={() => duplicateEntry(w)}
                                        title="Duplicate Task"
                                        className="text-gray-400 hover:text-blue-600 p-1.5 hover:bg-blue-50 rounded-md transition-colors"
                                    >
                                        <Copy className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                        onClick={() => removeEntry(w.id)} 
                                        title="Remove Task"
                                        className="text-gray-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-md transition-colors"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        ))}
      </div>

      <div className="mt-6 bg-gray-50 p-4 rounded-lg border border-gray-200 flex justify-between items-center">
         <span className="text-gray-600 font-semibold">Total Man Hours</span>
         <span className="text-2xl font-bold text-teal-700">{totalHours.toFixed(2)} <span className="text-sm text-gray-500 font-normal">hrs</span></span>
      </div>
      
      {totalHours > 8 && (
          <div className="mt-4 p-4 bg-orange-50 text-orange-800 rounded-lg border border-orange-100 flex items-start gap-3 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                  <span className="font-semibold">High Workload Warning:</span> Total hours exceed a standard 8-hour shift. 
                  The SHARP model recommends assessing fatigue risks for shifts longer than 8 hours. Consider splitting this workload.
              </div>
          </div>
      )}
    </div>
  );
};

export default WorkloadManager;