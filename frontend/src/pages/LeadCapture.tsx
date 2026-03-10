import { useState } from 'react';
import { leadService } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { Send, CheckCircle2, ArrowLeft } from 'lucide-react';

export const LeadCapture = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: '', phone: '', source: 'Manual Entry' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await leadService.createLead(formData);
            setSuccess(true);
            setTimeout(() => navigate('/leads'), 2000);
        } catch (error) {
            console.error("Failed to submit", error);
        } finally {
            setLoading(false);
        }
    };

    if (success) return (
        <div className="flex flex-col h-[60vh] items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center animate-bounce">
                <CheckCircle2 size={40} className="text-green-500" />
            </div>
            <h2 className="text-3xl font-bold text-white">Lead Captured!</h2>
            <p className="text-slate-400">Agent assigned successfully. Redirecting...</p>
        </div>
    )

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <Link to="/leads" className="inline-flex items-center text-slate-400 hover:text-white transition-colors">
                <ArrowLeft size={16} className="mr-2" /> Back to Leads
            </Link>
            <div className="bg-surface-dark border border-slate-700/50 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                {/* Glow Effects */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>

                <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold text-white tracking-tight mb-2">Capture New Lead</h2>
                    <p className="text-slate-400">Simulate a webhook or manual entry into the CRM.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                        <input
                            required
                            type="text"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-background-dark border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                            placeholder="e.g. Rahul Sharma"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Phone Number</label>
                        <input
                            required
                            type="tel"
                            value={formData.phone}
                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full bg-background-dark border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                            placeholder="+91 98765 43210"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Lead Source</label>
                        <select
                            value={formData.source}
                            onChange={e => setFormData({ ...formData, source: e.target.value })}
                            className="w-full bg-background-dark border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none appearance-none"
                        >
                            <option>Website Form</option>
                            <option>WhatsApp</option>
                            <option>Social Media</option>
                            <option>Phone Call</option>
                            <option>Manual Entry</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white font-bold text-lg rounded-xl px-4 py-4 mt-8 transition-all shadow-lg shadow-primary-900/20 disabled:opacity-70"
                    >
                        {loading ? <span className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></span> : <><Send size={20} /> Submit Lead</>}
                    </button>
                </form>
            </div>
        </div>
    );
};
