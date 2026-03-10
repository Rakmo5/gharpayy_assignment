import { useState } from 'react';
import { leadService } from '../services/api';
import { Settings as SettingsIcon, Database, Zap } from 'lucide-react';

export const Settings = () => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSimulateLeads = async () => {
        setLoading(true);
        setMessage('');
        try {
            const dummyLeads = [
                { name: 'Karan Singh', phone: '9876543210', source: 'Website Form' },
                { name: 'Aisha Gupta', phone: '9876543211', source: 'WhatsApp' },
                { name: 'Vikram Joshi', phone: '9876543212', source: 'Social Media' },
                { name: 'Sneha Patel', phone: '9876543213', source: 'Phone Call' },
                { name: 'Ravi Kumar', phone: '9876543214', source: 'Website Form' }
            ];

            for (const lead of dummyLeads) {
                await leadService.createLead(lead);
            }

            setMessage('Successfully generated 5 dummy leads! Check specific agents closely.');
        } catch (error) {
            console.error(error);
            setMessage('Error generating leads.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-3 bg-surface-dark p-6 rounded-2xl border border-slate-700/50 shadow-xl">
                <SettingsIcon size={32} className="text-slate-400" />
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight">System Settings</h2>
                    <p className="text-slate-400 mt-1">Configure your CRM options and test integrations.</p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-surface-dark border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Zap className="text-yellow-500" />
                        <h3 className="text-xl font-bold text-slate-100">Webhook Simulation</h3>
                    </div>
                    <p className="text-slate-400 text-sm">
                        Use this utility to quickly generate multiple incoming leads. They will be automatically distributed to agents via the Round-Robin algorithm. This helps populate pipelines for testing.
                    </p>
                    <button
                        onClick={handleSimulateLeads}
                        disabled={loading}
                        className="bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-primary-900/20 w-full flex items-center justify-center gap-2"
                    >
                        {loading ? 'Generating...' : 'Simulate 5 Inbound Leads'}
                    </button>
                    {message && <p className="text-green-400 text-sm font-medium mt-2 text-center">{message}</p>}
                </div>

                <div className="bg-surface-dark border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4 opacity-75">
                    <div className="flex items-center gap-2 mb-2">
                        <Database className="text-blue-500" />
                        <h3 className="text-xl font-bold text-slate-100">Database Tools</h3>
                    </div>
                    <p className="text-slate-400 text-sm">
                        Database migration and reset tools. (Coming Soon)
                    </p>
                    <button disabled className="bg-slate-700 text-slate-500 px-5 py-2.5 rounded-xl font-medium w-full cursor-not-allowed">
                        Reset Database
                    </button>
                </div>
            </div>
        </div>
    );
};
