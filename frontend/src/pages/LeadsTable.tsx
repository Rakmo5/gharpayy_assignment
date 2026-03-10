import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../services/api';
import { Phone, Clock, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LeadsTable = () => {
    const { currentAgent } = useAuth();
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeads = async () => {
            try {
                const data = await leadService.getLeads(currentAgent?.id);
                setLeads(data);
            } catch (error) {
                console.error("Failed to fetch leads", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLeads();
    }, [currentAgent]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'NEW': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'CONTACTED': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
            case 'VISIT_SCHEDULED': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
            case 'BOOKED': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'LOST': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
        }
    }

    if (loading) return (
        <div className="flex h-64 items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-surface-dark p-6 rounded-2xl border border-slate-700/50 shadow-xl">
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight">Leads Management</h2>
                    <p className="text-slate-400 mt-1">Track and manage all your incoming properties inquiries.</p>
                </div>
                <Link to="/leads/new" className="bg-primary-600 hover:bg-primary-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-primary-900/20 hidden md:inline-flex">
                    + New Lead
                </Link>
            </div>

            <div className="bg-surface-dark border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-background-dark/50 border-b border-slate-700 text-slate-400 text-sm font-semibold uppercase tracking-wider">
                                <th className="p-4">Lead Name</th>
                                <th className="p-4">Contact</th>
                                <th className="p-4">Status & Source</th>
                                <th className="p-4">Assigned Agent</th>
                                <th className="p-4">Created Date</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/50">
                            {leads.map((lead) => (
                                <tr key={lead.id} className="hover:bg-slate-800/50 transition-colors group">
                                    <td className="p-4 font-medium text-slate-100 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-primary-900/30 flex items-center justify-center text-primary-500 font-bold border border-primary-500/20">
                                            {lead.name.charAt(0)}
                                        </div>
                                        {lead.name}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col space-y-1 text-sm">
                                            <span className="flex items-center text-slate-300 gap-2"><Phone size={14} className="text-slate-500" /> {lead.phone}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col gap-2 items-start">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(lead.status)}`}>
                                                {lead.status.replace('_', ' ')}
                                            </span>
                                            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">Source: {lead.source}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        {lead.owner ? (
                                            <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-800/50 px-3 py-1.5 rounded-full w-fit">
                                                <User size={14} className="text-primary-500" />
                                                {lead.owner.name}
                                            </div>
                                        ) : (
                                            <span className="text-sm text-slate-500 italic">Unassigned</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-slate-400 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Clock size={14} />
                                            {new Date(lead.createdAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <Link to={`/leads/${lead.id}`} className="inline-flex items-center gap-1 text-primary-500 hover:text-primary-400 text-sm font-medium transition-colors bg-primary-500/10 px-3 py-1.5 rounded-lg border border-primary-500/20 opacity-0 group-hover:opacity-100 focus:opacity-100">
                                            View Details <ArrowRight size={14} />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {leads.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-500">
                                        No leads captured yet. Submit via form to see them here!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
