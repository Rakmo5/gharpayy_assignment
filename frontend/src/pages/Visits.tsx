import { useEffect, useState } from 'react';
import { leadService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, MapPin, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Visits = () => {
    const { currentAgent } = useAuth();
    const [visits, setVisits] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVisits = async () => {
            try {
                const data = await leadService.getVisits(currentAgent?.id);
                setVisits(data);
            } catch (error) {
                console.error("Failed to fetch visits", error);
            } finally {
                setLoading(false);
            }
        };
        fetchVisits();
    }, [currentAgent]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'SCHEDULED': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
            case 'COMPLETED': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'CANCELLED': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
        }
    }

    if (loading) return (
        <div className="flex h-64 items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
    );

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex justify-between items-center bg-surface-dark p-6 rounded-2xl border border-slate-700/50 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                        <Calendar className="text-yellow-500" /> Planned Visits
                    </h2>
                    <p className="text-slate-400 mt-1">Manage and track your upcoming property visits.</p>
                </div>
            </div>

            <div className="grid gap-4">
                {visits.map((visit) => (
                    <div key={visit.id} className="bg-surface-dark border border-slate-700/50 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row gap-6 justify-between items-start md:items-center hover:shadow-2xl transition-all group">
                        <div className="space-y-3 flex-1">
                            <div className="flex items-center gap-3">
                                <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                                    <MapPin className="text-primary-500" size={20} />
                                    {visit.propertyName}
                                </h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(visit.status)}`}>
                                    {visit.status}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                                <span className="flex items-center gap-1.5"><Clock size={16} /> {new Date(visit.visitDateTime).toLocaleString()}</span>
                                <span className="flex items-center gap-1.5"><User size={16} /> Lead: {visit.lead?.name || 'Unknown'}</span>
                                {!currentAgent && (
                                    <span className="flex items-center gap-1.5 bg-slate-800 px-2 py-0.5 rounded text-xs">Agent: {visit.agent?.name || 'Unassigned'}</span>
                                )}
                            </div>

                            {visit.notes && (
                                <p className="text-sm text-slate-400 bg-background-dark p-3 rounded-lg border border-slate-800">
                                    <strong>Notes:</strong> {visit.notes}
                                </p>
                            )}
                        </div>

                        <Link
                            to={`/leads/${visit.leadId}`}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-xl transition-colors border border-slate-700 flex items-center gap-2"
                        >
                            Open Lead <ArrowRight size={16} />
                        </Link>
                    </div>
                ))}

                {visits.length === 0 && (
                    <div className="bg-surface-dark border border-slate-700/50 rounded-2xl p-12 text-center shadow-xl">
                        <Calendar size={48} className="mx-auto text-slate-600 mb-4" />
                        <h3 className="text-xl font-semibold text-slate-300">No Visits Scheduled</h3>
                        <p className="text-slate-500 mt-2">Go to a lead's profile to schedule your first property visit.</p>
                        <Link to="/leads" className="inline-block mt-6 bg-primary-600 hover:bg-primary-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
                            Browse Leads
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};
