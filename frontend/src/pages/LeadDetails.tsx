import { useEffect, useState } from 'react';
import { leadService } from '../services/api';
import { useParams, Link } from 'react-router-dom';
import { Phone, Clock, User, ArrowLeft, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import type { Agent } from '../context/AuthContext';

export const LeadDetails = () => {
    const { id } = useParams();
    const [lead, setLead] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Visit Scheduling Form State
    const [showVisitModal, setShowVisitModal] = useState(false);
    const [visitProp, setVisitProp] = useState('');
    const [visitDate, setVisitDate] = useState('');
    const [visitNotes, setVisitNotes] = useState('');

    const [agents, setAgents] = useState<Agent[]>([]);

    useEffect(() => {
        leadService.getAgents().then(setAgents).catch(console.error);
    }, []);

    const fetchLead = async () => {
        try {
            if (!id) return;
            const data = await leadService.getLead(id);
            setLead(data);
        } catch (error) {
            console.error("Failed to fetch lead", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLead();
    }, [id]);

    const STAGES = [
        'NEW', 'CONTACTED', 'REQUIREMENT_COLLECTED', 'PROPERTY_SUGGESTED',
        'VISIT_SCHEDULED', 'VISIT_COMPLETED', 'BOOKED', 'LOST'
    ];

    const handleStageChange = async (newStage: string) => {
        try {
            if (!id) return;
            await leadService.updateLead(id, { status: newStage });
            fetchLead(); // Refresh timeline and status
        } catch (err) {
            console.error("Failed to update status", err)
        }
    }

    const handleAgentChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        try {
            if (!id) return;
            const newAgentId = e.target.value;
            await leadService.updateLead(id, { ownerId: newAgentId || null });
            fetchLead(); // Refresh timeline and agent
        } catch (err) {
            console.error("Failed to update agent", err);
        }
    }

    const handleScheduleVisit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (!id) return;
            await leadService.scheduleVisit({
                leadId: id,
                propertyName: visitProp,
                visitDateTime: visitDate,
                notes: visitNotes,
                agentId: lead.ownerId
            });
            setShowVisitModal(false);
            fetchLead();
        } catch (err) {
            console.error("Failed to schedule", err)
        }
    }

    if (loading) return (
        <div className="flex h-64 items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
    );

    if (!lead) return <div className="text-white text-center py-12">Lead not found.</div>;

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <Link to="/leads" className="inline-flex items-center text-slate-400 hover:text-white transition-colors">
                <ArrowLeft size={16} className="mr-2" /> Back to Leads
            </Link>

            {/* Header Profile */}
            <div className="bg-surface-dark p-8 rounded-2xl border border-slate-700/50 shadow-xl flex flex-col md:flex-row gap-8 items-start justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>

                <div className="flex gap-6 items-center">
                    <div className="w-20 h-20 rounded-full bg-background-dark flex items-center justify-center text-3xl text-primary-500 font-bold border-2 border-primary-500/20 shadow-inner">
                        {lead.name.charAt(0)}
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">{lead.name}</h1>
                        <div className="flex items-center gap-4 mt-2 text-slate-400">
                            <span className="flex items-center gap-1.5 bg-slate-800/50 px-3 py-1 rounded-full text-sm border border-slate-700"><Phone size={14} /> {lead.phone}</span>
                            <span className="flex items-center gap-1.5 bg-slate-800/50 px-3 py-1 rounded-full text-sm border border-slate-700">
                                <User size={14} /> Agent:
                                <select
                                    className="bg-transparent text-primary-400 font-semibold focus:outline-none appearance-none pr-4 min-w-[120px] cursor-pointer"
                                    value={lead.ownerId || ''}
                                    onChange={handleAgentChange}
                                >
                                    <option value="" className="text-slate-900 bg-white">Unassigned</option>
                                    {agents.map(a => (
                                        <option key={a.id} value={a.id} className="text-slate-900 bg-white">{a.name}</option>
                                    ))}
                                </select>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="text-right">
                    <span className="text-sm text-slate-500 uppercase tracking-widest font-semibold block mb-2">Current Stage</span>
                    <span className="bg-primary-500/10 text-primary-500 border border-primary-500/20 px-4 py-2 rounded-xl font-bold text-lg inline-flex items-center gap-2">
                        <CheckCircle2 size={18} /> {lead.status.replace('_', ' ')}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Content Area */}
                <div className="md:col-span-2 space-y-6">

                    {/* Pipeline Mover */}
                    <div className="bg-surface-dark border border-slate-700/50 rounded-2xl p-6 shadow-xl">
                        <h3 className="text-xl font-bold text-white mb-4">Pipeline Progress</h3>
                        <div className="flex flex-wrap gap-2">
                            {STAGES.map((stage) => {
                                const isActive = lead.status === stage;
                                return (
                                    <button
                                        key={stage}
                                        onClick={() => handleStageChange(stage)}
                                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${isActive
                                            ? 'bg-primary-600 text-white border-primary-500 shadow-md shadow-primary-900/40 ring-2 ring-primary-500/50 ring-offset-2 ring-offset-surface-dark'
                                            : 'bg-background-dark text-slate-400 border-slate-700 hover:border-slate-500 hover:text-slate-200'
                                            }`}
                                    >
                                        {stage.replace('_', ' ')}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Visits Panel */}
                    <div className="bg-surface-dark border border-slate-700/50 rounded-2xl p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2"><Calendar className="text-primary-500" /> Scheduled Visits</h3>
                            <button
                                onClick={() => setShowVisitModal(!showVisitModal)}
                                className="text-sm bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors border border-slate-600"
                            >
                                Schedule Visit
                            </button>
                        </div>

                        {showVisitModal && (
                            <form onSubmit={handleScheduleVisit} className="mb-6 bg-background-dark p-4 rounded-xl border border-slate-700 space-y-4">
                                <h4 className="font-semibold text-slate-200 mb-2">New Visit Details</h4>
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Property Name</label>
                                    <input required type="text" value={visitProp} onChange={e => setVisitProp(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Date & Time</label>
                                    <input required type="datetime-local" value={visitDate} onChange={e => setVisitDate(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Notes (Optional)</label>
                                    <textarea value={visitNotes} onChange={e => setVisitNotes(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none" />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <button type="button" onClick={() => setShowVisitModal(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancel</button>
                                    <button type="submit" className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-medium">Save Visit</button>
                                </div>
                            </form>
                        )}

                        <div className="space-y-3">
                            {lead.visits?.map((v: any) => (
                                <div key={v.id} className="bg-background-dark p-4 rounded-xl border border-slate-700 flex justify-between items-center group">
                                    <div>
                                        <p className="font-semibold text-slate-200">{v.propertyName}</p>
                                        <p className="text-sm text-slate-400 flex items-center gap-1 mt-1"><Clock size={12} /> {new Date(v.visitDateTime).toLocaleString()}</p>
                                    </div>
                                    <span className="bg-slate-800 text-primary-400 border border-primary-900 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
                                        {v.status}
                                    </span>
                                </div>
                            ))}
                            {(!lead.visits || lead.visits.length === 0) && <p className="text-slate-500 text-sm">No visits scheduled.</p>}
                        </div>
                    </div>
                </div>

                {/* Sidebar Area: Timeline */}
                <div className="bg-surface-dark border border-slate-700/50 rounded-2xl p-6 shadow-xl relative overflow-hidden h-[600px] flex flex-col">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 sticky top-0 bg-surface-dark z-10 pb-2 border-b border-slate-700/50">
                        <FileText className="text-primary-500" /> Activity Timeline
                    </h3>

                    <div className="overflow-y-auto flex-1 pr-2 space-y-6">
                        {lead.activities?.map((act: any) => (
                            <div key={act.id} className="relative pl-6 pb-2 border-l-2 border-slate-700 last:border-0 last:pb-0 group">
                                <div className="absolute w-3 h-3 bg-primary-500 rounded-full -left-[7px] top-1.5 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                                <p className="font-semibold text-slate-200 text-sm">{act.action}</p>
                                {act.description && <p className="text-xs text-slate-400 mt-1.5 leading-relaxed bg-slate-800/30 p-2 rounded-lg">{act.description}</p>}
                                <span className="text-[10px] text-slate-500 font-mono mt-2 block uppercase tracking-wider">{new Date(act.createdAt).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
