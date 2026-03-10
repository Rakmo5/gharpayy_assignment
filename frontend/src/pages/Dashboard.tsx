import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../services/api';
import { BarChart3, Users, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
    const { currentAgent } = useAuth();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await leadService.getDashboardStats(currentAgent?.id);
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [currentAgent]);

    if (loading) return (
        <div className="flex h-64 items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
    );

    const statCards = [
        { title: 'Total Leads', value: stats?.totalLeads || 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { title: 'Visits Scheduled', value: stats?.visitsScheduled || 0, icon: CalendarCheck, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
        { title: 'Completed Visits', value: stats?.visitsCompleted || 0, icon: BarChart3, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { title: 'Bookings Confirmed', value: stats?.bookingsConfirmed || 0, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h2>
                <Link to="/leads/new" className="bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-primary-900/20">
                    Submit New Lead
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, idx) => {
                    const Icon = card.icon;
                    return (
                        <div key={idx} className="bg-surface-dark border border-slate-700/50 p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-xl ${card.bg}`}>
                                    <Icon size={24} className={card.color} />
                                </div>
                                <span className="text-3xl font-extrabold text-white">{card.value}</span>
                            </div>
                            <h3 className="text-slate-400 font-medium">{card.title}</h3>
                        </div>
                    );
                })}
            </div>

            <div className="mt-8 bg-surface-dark border border-slate-700/50 rounded-2xl p-6 shadow-xl">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <BarChart3 className="text-primary-500" />
                    Pipeline Metrics
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {stats?.leadsByPipelineStatus?.map((stage: any) => (
                        <div key={stage.status} className="bg-background-dark p-4 rounded-xl border border-slate-800">
                            <p className="text-sm text-slate-400 mb-1">{stage.status}</p>
                            <p className="text-2xl font-bold text-slate-100">{stage.count}</p>
                        </div>
                    ))}
                    {(!stats?.leadsByPipelineStatus || stats.leadsByPipelineStatus.length === 0) && (
                        <div className="col-span-full text-center text-slate-500 py-8">No leads in the pipeline yet.</div>
                    )}
                </div>
            </div>
        </div>
    );
};
