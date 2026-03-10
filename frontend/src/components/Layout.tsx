import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, Settings, Menu, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Agent } from '../context/AuthContext';
import { leadService } from '../services/api';
import { useEffect, useState } from 'react';

const Sidebar = () => {
    const location = useLocation();
    const { currentAgent, setCurrentAgent } = useAuth();
    const [agents, setAgents] = useState<Agent[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);

    useEffect(() => {
        leadService.getAgents().then(setAgents).catch(console.error);
    }, []);

    const navItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Leads Pipeline', path: '/leads', icon: Users },
        { name: 'Visits', path: '/visits', icon: Calendar },
        { name: 'Settings', path: '/settings', icon: Settings },
    ];

    return (
        <div className="w-64 bg-surface-dark border-r border-slate-700 h-screen hidden md:flex flex-col">
            <div className="p-6 border-b border-slate-700">
                <h1 className="text-2xl font-bold text-primary-500 tracking-wider">Gharpayy CRM</h1>
            </div>
            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path || (location.pathname.startsWith('/leads') && item.path === '/leads');

                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <Icon size={20} className={isActive ? 'text-white' : 'text-slate-400'} />
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-700 relative">
                <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="w-full flex items-center justify-between space-x-3 px-4 py-2 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-sm text-primary-500">
                            {currentAgent ? currentAgent.name.charAt(0) : 'G'}
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-medium text-slate-200 truncate w-24">{currentAgent ? currentAgent.name : 'Guest User'}</p>
                            <p className="text-xs text-slate-500 truncate w-24">{currentAgent ? 'Agent' : 'Click to Login'}</p>
                        </div>
                    </div>
                    <ChevronDown size={16} className="text-slate-400" />
                </button>

                {showDropdown && (
                    <div className="absolute bottom-full left-4 right-4 mb-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden py-1 z-50">
                        <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700">Simulate Login As:</div>
                        {agents.map(a => (
                            <button
                                key={a.id}
                                onClick={() => { setCurrentAgent(a); setShowDropdown(false); window.location.reload(); }}
                                className={`w-full text-left px-4 py-3 text-sm hover:bg-slate-700 transition-colors ${currentAgent?.id === a.id ? 'text-primary-500 font-medium bg-slate-700/50' : 'text-slate-300'}`}
                            >
                                {a.name}
                            </button>
                        ))}
                        <div className="border-t border-slate-700 mt-1">
                            <button
                                onClick={() => { setCurrentAgent(null); setShowDropdown(false); window.location.reload(); }}
                                className="w-full flex items-center px-4 py-3 text-sm text-red-400 hover:bg-slate-700 transition-colors"
                            >
                                <LogOut size={14} className="mr-2" /> Logout (Global)
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const Layout = () => {
    return (
        <div className="flex h-screen bg-background-dark overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* Mobile Header */}
                <header className="md:hidden flex items-center justify-between p-4 bg-surface-dark border-b border-slate-700">
                    <h1 className="text-xl font-bold text-primary-500">Gharpayy CRM</h1>
                    <button className="text-slate-400 hover:text-white">
                        <Menu size={24} />
                    </button>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto px-6 py-8">
                    <div className="max-w-7xl mx-auto backdrop-blur-sm relative z-10">
                        <Outlet />
                    </div>

                    {/* Background glowing effects for premium look */}
                    <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>
                    <div className="absolute bottom-0 right-1/4 w-[30rem] h-[30rem] bg-indigo-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
                </main>
            </div>
        </div>
    );
};
