import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// 1. Lead Capture with Round Robin Assignment
let currentAgentIndex = 0;

app.post('/api/leads', async (req, res) => {
  try {
    const { name, phone, source } = req.body;

    if (!name || !phone || !source) {
      return res.status(400).json({ error: 'Name, phone, and source are required' });
    }

    // Assign an Agent (Round Robin)
    const agents = await prisma.agent.findMany();
    let assignedUserId = null;

    if (agents.length > 0) {
      assignedUserId = agents[currentAgentIndex].id;
      currentAgentIndex = (currentAgentIndex + 1) % agents.length;
    }

    const lead = await prisma.lead.create({
      data: {
        name,
        phone,
        source,
        ownerId: assignedUserId,
        status: 'NEW',
      },
      include: { owner: true }
    });

    // Log Activity
    await prisma.activity.create({
      data: {
        leadId: lead.id,
        action: 'Lead Created',
        description: `Lead arrived from ${source} and assigned to ${lead.owner?.name || 'No Agent'}`,
      }
    });

    return res.status(201).json(lead);
  } catch (error) {
    console.error('Error creating lead:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 2. Fetch Dashboard Stats
app.get('/api/dashboard', async (req, res) => {
  try {
    const { agentId } = req.query;
    const whereClause = agentId ? { ownerId: String(agentId) } : {};
    const visitWhereClause = agentId ? { agentId: String(agentId) } : {};

    const totalLeads = await prisma.lead.count({ where: whereClause });
    const visitsScheduled = await prisma.visit.count({ where: { status: 'SCHEDULED', ...visitWhereClause } });
    const visitsCompleted = await prisma.visit.count({ where: { status: 'COMPLETED', ...visitWhereClause } });
    const bookingsConfirmed = await prisma.lead.count({ where: { status: 'BOOKED', ...whereClause } });

    // Group leads by status
    const leadsByStatusRaw = await prisma.lead.groupBy({
      by: ['status'],
      where: whereClause,
      _count: {
        status: true,
      },
    });

    const leadsByPipelineStatus = leadsByStatusRaw.map(item => ({
      status: item.status,
      count: item._count.status
    }));

    return res.json({
      totalLeads,
      visitsScheduled,
      visitsCompleted,
      bookingsConfirmed,
      leadsByPipelineStatus
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. Get all leads (for the Leads Table)
app.get('/api/leads', async (req, res) => {
  try {
    const { agentId } = req.query;
    const whereClause = agentId ? { ownerId: String(agentId) } : {};

    const leads = await prisma.lead.findMany({
      where: whereClause,
      include: { owner: true },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(leads);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch single lead details
app.get('/api/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: { owner: true, activities: { orderBy: { createdAt: 'desc' } }, visits: true }
    });
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    return res.json(lead);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update Lead (Pipeline Stage or Assigned Agent)
app.put('/api/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, ownerId } = req.body;

    const currentLead = await prisma.lead.findUnique({
      where: { id },
      include: { owner: true }
    });
    if (!currentLead) return res.status(404).json({ error: "Lead not found" });

    const updateData: any = {};
    if (status) updateData.status = status;
    if (ownerId !== undefined) updateData.ownerId = ownerId;

    const lead = await prisma.lead.update({
      where: { id },
      data: updateData,
      include: { owner: true }
    });

    if (status && status !== currentLead.status) {
      await prisma.activity.create({
        data: {
          leadId: id,
          action: 'Stage Updated',
          description: `Lead moved from ${currentLead.status} to ${status}`,
        }
      });
    }

    if (ownerId && ownerId !== currentLead.ownerId) {
      await prisma.activity.create({
        data: {
          leadId: id,
          action: 'Agent Reassigned',
          description: `Lead reassigned globally to ${lead.owner?.name}`,
        }
      });
    }

    return res.json(lead);
  } catch (error) {
    console.error('Update lead error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Schedule Visits
app.get('/api/visits', async (req, res) => {
  try {
    const { agentId } = req.query;
    const whereClause = agentId ? { agentId: String(agentId) } : {};

    const visits = await prisma.visit.findMany({
      where: whereClause,
      include: { agent: true, lead: true },
      orderBy: { visitDateTime: 'asc' }
    });
    return res.json(visits);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Schedule Visit
app.post('/api/visits', async (req, res) => {
  try {
    const { leadId, propertyName, visitDateTime, notes, agentId } = req.body;

    const visit = await prisma.visit.create({
      data: {
        leadId,
        propertyName,
        visitDateTime: new Date(visitDateTime),
        notes,
        agentId,
        status: 'SCHEDULED'
      }
    });

    // Update lead status automatically
    await prisma.lead.update({
      where: { id: leadId },
      data: { status: 'VISIT_SCHEDULED' }
    })

    await prisma.activity.create({
      data: {
        leadId: leadId,
        action: 'Visit Scheduled',
        description: `Visit scheduled for ${propertyName} on ${new Date(visitDateTime).toLocaleString()}`,
      }
    });

    return res.status(201).json(visit);
  } catch (error) {
    console.error('Error scheduling visit', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});


// Basic active lead follow up check
app.get('/api/reminders', async (req, res) => {
  try {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const inactiveLeads = await prisma.lead.findMany({
      where: {
        updatedAt: {
          lt: twentyFourHoursAgo
        },
        status: {
          notIn: ['BOOKED', 'LOST']
        }
      },
      include: { owner: true }
    });

    return res.json(inactiveLeads);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
})


// Fetch all agents for the switcher
app.get('/api/agents', async (req, res) => {
  try {
    const agents = await prisma.agent.findMany();
    return res.json(agents);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Setup Agents (For MVP testing purposes)
app.post('/api/setup-agents', async (req, res) => {
  try {
    const count = await prisma.agent.count();
    if (count > 0) return res.json({ message: "Agents already exist" });

    await prisma.agent.createMany({
      data: [
        { name: 'Arjun Field Agent', email: 'arjun@gharpayy.com' },
        { name: 'Priya Sales', email: 'priya@gharpayy.com' },
        { name: 'Rohan Closer', email: 'rohan@gharpayy.com' },
      ]
    });
    return res.json({ message: "Agents created" })

  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
})

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
