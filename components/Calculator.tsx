
import React, { useState, useMemo } from 'react';
import { Bid, WorkloadEntry, PricingFrequency, PricingConfig, WorkloadEstimate, CompanyProfile } from '../types';
import WorkloadManager from './RoomManager';
import { ArrowLeft, Save, Wand2, Printer } from 'lucide-react';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { generateProposal, auditBid } from '../services/geminiService';

interface CalculatorProps {
  initialBid?: Bid;
  onSave: (bid: Bid) => void;
  onCancel: () => void;
}

const Calculator: React.FC<CalculatorProps> = ({ initialBid, onSave, onCancel }) => {
  const [clientName, setClientName] = useState(initialBid?.clientName || '');
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(initialBid?.companyProfile || { name: '', email: '', phone: '' });
  const [frequency, setFrequency] = useState<PricingFrequency>(initialBid?.frequency || PricingFrequency.WEEKLY);
  const [workload, setWorkload] = useState<WorkloadEntry[]>(initialBid?.workload || []);
  const [pricing, setPricing] = useState<PricingConfig>(initialBid?.pricing || {
    hourlyRate: 35,
    supplyCostPercent: 3,
    overheadPercent: 15,
    profitMarginPercent: 20
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiProposal, setAiProposal] = useState(initialBid?.aiProposal || '');
  const [auditResult, setAuditResult] = useState('');

  // -- Workload Calculation Logic --
  const estimate: WorkloadEstimate = useMemo(() => {
    let totalSqFt = 0;
    let totalHours = 0;

    workload.forEach(entry => {
      // Approximate SqFt calc just for reporting, assumes SqFt units are actual SqFt
      if (entry.quantityUnit === 'SqFt') totalSqFt += entry.quantity;
      totalHours += entry.hours;
    });

    const laborCost = totalHours * pricing.hourlyRate;
    
    // Cost Plus Pricing Logic
    const totalMarginPercent = (pricing.supplyCostPercent + pricing.overheadPercent + pricing.profitMarginPercent) / 100;
    let totalPrice = 0;
    
    // Formula: Price = LaborCost / (1 - Margin%)
    // If margins are too high (>=100%), fallback to simple markup
    if (totalMarginPercent < 0.95) {
        totalPrice = laborCost / (1 - totalMarginPercent);
    } else {
        totalPrice = laborCost * 2; 
    }

    const supplyCost = totalPrice * (pricing.supplyCostPercent / 100);
    const overheadCost = totalPrice * (pricing.overheadPercent / 100);
    const profit = totalPrice * (pricing.profitMarginPercent / 100);

    // Monthly calculation based on frequency
    let visitsPerMonth = 4.33; // Weekly default
    if (frequency === PricingFrequency.DAILY) visitsPerMonth = 21.65;
    if (frequency === PricingFrequency.BIWEEKLY) visitsPerMonth = 2.16;
    if (frequency === PricingFrequency.MONTHLY) visitsPerMonth = 1;
    if (frequency === PricingFrequency.ONE_TIME) visitsPerMonth = 1; // Just show single price

    return {
      totalSqFt,
      totalHoursPerVisit: totalHours,
      laborCost,
      supplyCost,
      overheadCost,
      profit,
      totalPricePerVisit: totalPrice,
      monthlyPrice: frequency === PricingFrequency.ONE_TIME ? totalPrice : totalPrice * visitsPerMonth
    };
  }, [workload, pricing, frequency]);

  const handleSave = () => {
    if (!clientName) {
        alert("Please enter a client name");
        return;
    }
    const bid: Bid = {
      id: initialBid?.id || Math.random().toString(36).substr(2, 9),
      clientName,
      clientAddress: '',
      companyProfile,
      dateCreated: initialBid?.dateCreated || new Date().toISOString(),
      workload,
      frequency,
      pricing,
      aiProposal,
      status: initialBid?.status || 'Draft'
    };
    onSave(bid);
  };

  const generateAIContent = async () => {
    setIsGenerating(true);
    // Parallel requests
    const [proposal, audit] = await Promise.all([
        generateProposal({ clientName, workload, frequency, companyProfile } as Bid, estimate),
        auditBid({ clientName, workload, frequency } as Bid, estimate)
    ]);
    setAiProposal(proposal);
    setAuditResult(audit);
    setIsGenerating(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const pieData = [
    { name: 'Labor', value: estimate.laborCost, color: '#0d9488' }, // teal-600
    { name: 'Supplies', value: estimate.supplyCost, color: '#f59e0b' }, // amber-500
    { name: 'Overhead', value: estimate.overheadCost, color: '#64748b' }, // slate-500
    { name: 'Profit', value: estimate.profit, color: '#10b981' }, // emerald-500
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 print:p-0 print:max-w-none">
      
      {/* CSS for Print Layout */}
      <style>
        {`
          @media print {
            body { background: white; }
            nav, .no-print { display: none !important; }
            .print-only { display: block !important; }
            .print-break-inside { break-inside: avoid; }
          }
        `}
      </style>

      {/* Header */}
      <div className="flex items-center justify-between mb-6 no-print">
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-800 flex items-center gap-2">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
        <div className="flex gap-3">
           <button onClick={handlePrint} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 font-medium flex items-center gap-2">
            <Printer className="w-4 h-4" /> Print
          </button>
           <button onClick={handleSave} className="bg-teal-600 text-white px-6 py-2 rounded-lg shadow hover:bg-teal-700 font-medium flex items-center gap-2">
            <Save className="w-4 h-4" /> Save Bid
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:block">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-2 space-y-6 print:w-full">
          
          {/* Company & Client Info Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 print:border-0 print:shadow-none print:p-0">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-4">
                 {/* My Company (Estimator) */}
                 <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">From (Your Company)</h3>
                    <div className="space-y-3">
                         <input 
                            type="text" 
                            className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-teal-500 text-sm print:border-0 print:p-0 print:font-bold print:text-lg"
                            value={companyProfile.name}
                            onChange={e => setCompanyProfile({...companyProfile, name: e.target.value})}
                            placeholder="Your Company Name"
                        />
                        <input 
                            type="email" 
                            className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-teal-500 text-sm print:border-0 print:p-0"
                            value={companyProfile.email}
                            onChange={e => setCompanyProfile({...companyProfile, email: e.target.value})}
                            placeholder="Email Address"
                        />
                         <input 
                            type="text" 
                            className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-teal-500 text-sm print:border-0 print:p-0"
                            value={companyProfile.phone}
                            onChange={e => setCompanyProfile({...companyProfile, phone: e.target.value})}
                            placeholder="Phone Number"
                        />
                    </div>
                 </div>

                 {/* Client Info */}
                 <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Prepared For (Client)</h3>
                    <div className="space-y-3">
                         <input 
                            type="text" 
                            className="w-full p-2 border rounded-md outline-none focus:ring-2 focus:ring-teal-500 text-sm print:border-0 print:p-0 print:font-bold print:text-lg"
                            value={clientName}
                            onChange={e => setClientName(e.target.value)}
                            placeholder="Client Company/Name"
                        />
                        <div className="flex items-center gap-2">
                             <label className="text-sm text-gray-600">Frequency:</label>
                             <select 
                                className="flex-1 p-2 border rounded-md outline-none focus:ring-2 focus:ring-teal-500 text-sm print:appearance-none print:border-0 print:p-0 print:font-semibold"
                                value={frequency}
                                onChange={e => setFrequency(e.target.value as PricingFrequency)}
                            >
                                {Object.values(PricingFrequency).map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                        </div>
                    </div>
                 </div>
             </div>
          </div>

          {/* Workload Manager */}
          <div className="print:hidden">
             <WorkloadManager workload={workload} onChange={setWorkload} />
          </div>

          {/* Printable Workload View */}
          <div className="hidden print:block mt-8">
              <h3 className="text-lg font-bold border-b pb-2 mb-4">Detailed Scope of Work</h3>
              <table className="w-full text-sm">
                  <thead>
                      <tr className="border-b border-gray-300">
                          <th className="text-left py-2">Task / Area</th>
                          <th className="text-left py-2">Method / Tool</th>
                          <th className="text-right py-2">Frequency</th>
                      </tr>
                  </thead>
                  <tbody>
                      {workload.map(w => (
                          <tr key={w.id} className="border-b border-gray-100">
                              <td className="py-2">
                                  <div className="font-bold">{w.task}</div>
                                  <div className="text-xs text-gray-600">{w.area} - {w.location}</div>
                              </td>
                              <td className="py-2">
                                  <div>{w.tool}</div>
                                  <div className="text-xs text-gray-600">{w.variation}</div>
                              </td>
                              <td className="text-right py-2">{frequency}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>

          {/* Pricing Config (Hidden in print usually, or show simplified) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 no-print">
             <h3 className="text-lg font-semibold text-gray-800 mb-4">Pricing Variables (Internal)</h3>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Hourly Labor ($)</label>
                    <input 
                        type="number" 
                        className="w-full p-2 border rounded-md"
                        value={pricing.hourlyRate}
                        onChange={e => setPricing({...pricing, hourlyRate: Number(e.target.value)})}
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Supplies (%)</label>
                    <input 
                        type="number" 
                        className="w-full p-2 border rounded-md"
                        value={pricing.supplyCostPercent}
                        onChange={e => setPricing({...pricing, supplyCostPercent: Number(e.target.value)})}
                    />
                </div>
                 <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Overhead (%)</label>
                    <input 
                        type="number" 
                        className="w-full p-2 border rounded-md"
                        value={pricing.overheadPercent}
                        onChange={e => setPricing({...pricing, overheadPercent: Number(e.target.value)})}
                    />
                </div>
                 <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Profit (%)</label>
                    <input 
                        type="number" 
                        className="w-full p-2 border rounded-md"
                        value={pricing.profitMarginPercent}
                        onChange={e => setPricing({...pricing, profitMarginPercent: Number(e.target.value)})}
                    />
                </div>
             </div>
          </div>

        </div>

        {/* Right Column: Live Estimates & AI */}
        <div className="space-y-6 print:hidden">
            
            {/* Financial Summary Card */}
            <div className="bg-teal-900 text-white p-6 rounded-xl shadow-lg">
                <h3 className="text-teal-100 text-sm font-semibold uppercase tracking-wider mb-4">Estimated Quote</h3>
                <div className="flex justify-between items-end mb-2">
                    <span className="text-3xl font-bold">${estimate.totalPricePerVisit.toFixed(2)}</span>
                    <span className="text-teal-200 text-sm mb-1">/ visit</span>
                </div>
                {frequency !== PricingFrequency.ONE_TIME && (
                    <div className="text-teal-300 text-sm border-t border-teal-800 pt-2 mt-2">
                        Approx. <strong className="text-white">${estimate.monthlyPrice.toFixed(2)}</strong> / month
                    </div>
                )}
                
                <div className="mt-6 space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-teal-200">Tasks</span>
                        <span className="font-medium">{workload.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-teal-200">Est. Hours</span>
                        <span className="font-medium">{estimate.totalHoursPerVisit.toFixed(2)} hrs</span>
                    </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-teal-200">Profit Margin</span>
                        <span className="font-medium text-green-400">${estimate.profit.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* Breakdown Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-64 flex flex-col">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Cost Breakdown</h4>
                <div className="flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <RePieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={70}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                            <Legend verticalAlign="bottom" height={36} iconSize={10}/>
                        </RePieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* AI Actions */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
                <div className="flex items-center gap-2 mb-3">
                    <Wand2 className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-indigo-900 font-semibold">AI Assistant</h3>
                </div>
                <p className="text-xs text-indigo-700 mb-4">
                    Generate a professional proposal and audit your workload based on SHARP and ISSA standards.
                </p>
                <button 
                    onClick={generateAIContent}
                    disabled={isGenerating || workload.length === 0}
                    className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-all flex justify-center items-center gap-2"
                >
                    {isGenerating ? (
                        <>Processing...</>
                    ) : (
                        <>Generate Proposal & Audit</>
                    )}
                </button>
            </div>
        </div>
      </div>

      {/* Print Only Footer Total */}
      <div className="hidden print:block mt-8 border-t border-gray-300 pt-4">
          <div className="flex justify-end text-xl">
              <div className="text-right">
                  <div className="font-bold">Total Investment</div>
                  <div>${estimate.totalPricePerVisit.toFixed(2)} / {frequency === PricingFrequency.ONE_TIME ? 'visit' : 'visit'}</div>
                  {frequency !== PricingFrequency.ONE_TIME && (
                       <div className="text-sm text-gray-600 mt-1">${estimate.monthlyPrice.toFixed(2)} / month</div>
                  )}
              </div>
          </div>
      </div>

      {/* Results/Proposal Section */}
      {(aiProposal || auditResult) && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 no-print">
            {auditResult && (
                <div className="bg-white p-8 rounded-xl shadow-sm border border-yellow-100">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="w-2 h-6 bg-yellow-400 rounded-full"></span>
                        Workload Audit Results
                    </h3>
                    <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap font-mono bg-gray-50 p-4 rounded-lg border text-xs">
                        {auditResult}
                    </div>
                </div>
            )}

            {aiProposal && (
                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="w-2 h-6 bg-teal-600 rounded-full"></span>
                        Generated Proposal
                    </h3>
                    <div className="prose prose-teal max-w-none text-gray-700 whitespace-pre-wrap">
                        {aiProposal}
                    </div>
                </div>
            )}
        </div>
      )}
    </div>
  );
};

export default Calculator;
