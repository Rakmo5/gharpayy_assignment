import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export interface Agent {
    id: string;
    name: string;
    email: string;
}

interface AuthContextType {
    currentAgent: Agent | null;
    setCurrentAgent: (agent: Agent | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    // Attempt to load from localStorage so it persists across refreshes
    const [currentAgent, setCurrentAgentState] = useState<Agent | null>(() => {
        const saved = localStorage.getItem('currentAgent');
        return saved ? JSON.parse(saved) : null;
    });

    const setCurrentAgent = (agent: Agent | null) => {
        setCurrentAgentState(agent);
        if (agent) {
            localStorage.setItem('currentAgent', JSON.stringify(agent));
        } else {
            localStorage.removeItem('currentAgent');
        }
    };

    return (
        <AuthContext.Provider value={{ currentAgent, setCurrentAgent }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
