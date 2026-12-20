const express = require('express');
const cors = require('cors');
const applicationRoutes = require('./routes/applicationRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// The Express app lives here (separate from server.js) so tests can import it.
const app = express();

app.use(cors());
app.use(express.json());

// Simple check that the server is up.
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/applications', applicationRoutes);

// These two must come last.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
