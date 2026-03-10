const API_URL = '/api';

export const leadService = {
    getAgents: async () => {
        const res = await fetch(`${API_URL}/agents`);
        if (!res.ok) throw new Error("Failed to fetch agents");
        return res.json();
    },

    getDashboardStats: async (agentId?: string) => {
        const query = agentId ? `?agentId=${agentId}` : '';
        const res = await fetch(`${API_URL}/dashboard${query}`);
        if (!res.ok) throw new Error("Failed to fetch dashboard stats");
        return res.json();
    },

    getLeads: async (agentId?: string) => {
        const query = agentId ? `?agentId=${agentId}` : '';
        const res = await fetch(`${API_URL}/leads${query}`);
        if (!res.ok) throw new Error("Failed to fetch leads");
        return res.json();
    },

    getLead: async (id: string) => {
        const res = await fetch(`${API_URL}/leads/${id}`);
        if (!res.ok) throw new Error("Failed to fetch lead");
        return res.json();
    },

    createLead: async (leadData: { name: string; phone: string; source: string }) => {
        const res = await fetch(`${API_URL}/leads`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(leadData)
        });
        if (!res.ok) throw new Error("Failed to create lead");
        return res.json();
    },

    updateLead: async (id: string, data: any) => {
        const res = await fetch(`${API_URL}/leads/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error("Failed to update lead");
        return res.json();
    },

    scheduleVisit: async (visitData: { leadId: string; propertyName: string; visitDateTime: string; notes?: string; agentId?: string }) => {
        const res = await fetch(`${API_URL}/visits`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(visitData)
        });
        if (!res.ok) throw new Error("Failed to schedule visit");
        return res.json();
    },

    setupAgents: async () => {
        const res = await fetch(`${API_URL}/setup-agents`, { method: 'POST' });
        return res.json();
    },

    getVisits: async (agentId?: string) => {
        const query = agentId ? `?agentId=${agentId}` : '';
        const res = await fetch(`${API_URL}/visits${query}`);
        if (!res.ok) throw new Error("Failed to fetch visits");
        return res.json();
    }
};
