const Incident = require('../models/Incident');

const CREATABLE_FIELDS = ['title', 'service', 'severity', 'owner', 'description'];
const UPDATABLE_FIELDS = ['title', 'service', 'severity', 'owner', 'description', 'status'];

function notFoundError(message) {
  const err = new Error(message);
  err.status = 404;
  return err;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pick(source, fields) {
  const result = {};
  for (const field of fields) {
    if (source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
}

async function getIncidents(req, res, next) {
  try {
    const { status, severity, service, search } = req.query;
    const filter = {};
    if (status) filter.status = String(status);
    if (severity) filter.severity = String(severity);
    if (service) filter.service = String(service);
    if (search) filter.title = { $regex: escapeRegExp(String(search)), $options: 'i' };

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: incidents });
  } catch (err) {
    next(err);
  }
}

async function getStats(req, res, next) {
  try {
    const [result] = await Incident.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          openBySeverity: [
            { $match: { status: { $ne: 'Resolved' } } },
            { $group: { _id: '$severity', count: { $sum: 1 } } },
          ],
          resolutionTime: [
            { $match: { status: 'Resolved', resolvedAt: { $ne: null } } },
            {
              $project: {
                minutes: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 60000] },
              },
            },
            { $group: { _id: null, avgMinutes: { $avg: '$minutes' } } },
          ],
        },
      },
    ]);

    const total = result.total[0]?.count || 0;

    const byStatus = { Open: 0, Investigating: 0, Resolved: 0 };
    for (const group of result.byStatus) {
      byStatus[group._id] = group.count;
    }

    const openBySeverity = { P1: 0, P2: 0, P3: 0, P4: 0 };
    for (const group of result.openBySeverity) {
      openBySeverity[group._id] = group.count;
    }

    const avgResolutionMinutes = Math.round(result.resolutionTime[0]?.avgMinutes || 0);

    res.json({
      success: true,
      data: { total, byStatus, openBySeverity, avgResolutionMinutes },
    });
  } catch (err) {
    next(err);
  }
}

async function getIncidentById(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(notFoundError('Incident not found'));
    }
    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
}

async function createIncident(req, res, next) {
  try {
    const incident = await Incident.create(pick(req.body, CREATABLE_FIELDS));
    res.status(201).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
}

async function updateIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(notFoundError('Incident not found'));
    }

    const { status, ...rest } = pick(req.body, UPDATABLE_FIELDS);
    Object.assign(incident, rest);

    if (status && status !== incident.status) {
      incident.updates.push({ message: `Status changed from ${incident.status} to ${status}` });

      if (status === 'Resolved') {
        incident.resolvedAt = new Date();
      } else if (incident.status === 'Resolved') {
        incident.resolvedAt = undefined;
      }

      incident.status = status;
    }

    await incident.save();
    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
}

async function deleteIncident(req, res, next) {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return next(notFoundError('Incident not found'));
    }
    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
}

async function addUpdate(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(notFoundError('Incident not found'));
    }

    incident.updates.push({ message: req.body.message });
    await incident.save();
    res.status(201).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getIncidents,
  getStats,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
  addUpdate,
};
