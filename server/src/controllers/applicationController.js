const Application = require('../models/Application');

// Fields the client is allowed to send. lastUpdated is deliberately missing.
const FIELDS = ['company', 'role', 'status', 'dateApplied', 'jobLink', 'notes'];

// Copy only the allowed fields from the request body.
function pickFields(body) {
  const data = {};
  FIELDS.forEach((f) => {
    if (body[f] !== undefined) data[f] = body[f];
  });
  return data;
}

// Escape characters that have a special meaning in regular expressions.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Wrap async handlers so errors go to the central error handler.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// GET /api/applications?status=Applied&search=acme
exports.list = wrap(async (req, res) => {
  const query = {};
  if (req.query.status) query.status = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(escapeRegex(String(req.query.search)), 'i');
    query.$or = [{ company: regex }, { role: regex }];
  }
  const applications = await Application.find(query).sort({ lastUpdated: -1 });
  res.json(applications);
});

// GET /api/applications/:id
exports.getOne = wrap(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) return res.status(404).json({ message: 'Application not found' });
  res.json(application);
});

// POST /api/applications
exports.create = wrap(async (req, res) => {
  const application = await Application.create({ ...pickFields(req.body), lastUpdated: new Date() });
  res.status(201).json(application);
});

// PUT /api/applications/:id
exports.update = wrap(async (req, res) => {
  const application = await Application.findByIdAndUpdate(
    req.params.id,
    { ...pickFields(req.body), lastUpdated: new Date() },
    { new: true, runValidators: true }
  );
  if (!application) return res.status(404).json({ message: 'Application not found' });
  res.json(application);
});

// DELETE /api/applications/:id
exports.remove = wrap(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) return res.status(404).json({ message: 'Application not found' });
  res.json({ message: 'Application deleted' });
});
