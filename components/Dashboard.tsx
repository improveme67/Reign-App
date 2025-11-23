
import React from 'react';
import { Bid } from '../types';
import { PlusCircle, FileText, Calendar, DollarSign } from 'lucide-react';

interface DashboardProps {
  bids: Bid[];
  onCreateNew: () => void;
  onViewBid: (bid: Bid) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ bids, onCreateNew, onViewBid }) => {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500">Manage your cleaning bids and proposals.</p>
        </div>
        <button
          onClick={onCreateNew}
          className="bg-teal-600 text-white px-4 py-2.5 rounded-lg shadow-lg hover:bg-teal-700 transition-all flex items-center gap-2 font-medium"
        >
          <PlusCircle className="w-5 h-5" />
          New Bid
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Bids</p>
            <p className="text-2xl font-bold text-gray-800">{bids.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <DollarSign className="w-6 h-6" />
            </div>
            <div>
            <p className="text-sm text-gray-500 font-medium">Active Value</p>
            <p className="text-2xl font-bold text-gray-800">$--</p>
            </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <Calendar className="w-6 h-6" />
            </div>
            <div>
            <p className="text-sm text-gray-500 font-medium">Pending</p>
            <p className="text-2xl font-bold text-gray-800">{bids.filter(b => b.status === 'Draft').length}</p>
            </div>
        </div>
      </div>

      <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Bids</h2>
      {bids.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-400 mb-4">No bids found. Start your first estimate.</p>
          <button onClick={onCreateNew} className="text-teal-600 font-medium hover:underline">Create Bid</button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 font-medium text-gray-500">Client</th>
                <th className="px-6 py-4 font-medium text-gray-500">Date</th>
                <th className="px-6 py-4 font-medium text-gray-500">Frequency</th>
                <th className="px-6 py-4 font-medium text-gray-500">Workload</th>
                <th className="px-6 py-4 font-medium text-gray-500">Status</th>
                <th className="px-6 py-4 font-medium text-gray-500 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bids.map(bid => (
                <tr key={bid.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => onViewBid(bid)}>
                  <td className="px-6 py-4 font-semibold text-gray-800">{bid.clientName}</td>
                  <td className="px-6 py-4 text-gray-600">{new Date(bid.dateCreated).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-gray-600">{bid.frequency}</td>
                  <td className="px-6 py-4 text-gray-600">{(bid.workload || []).length} Tasks</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      bid.status === 'Draft' ? 'bg-gray-100 text-gray-600' :
                      bid.status === 'Sent' ? 'bg-blue-100 text-blue-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      {bid.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-teal-600 font-medium hover:underline">
                    View
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
