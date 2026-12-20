const express = require('express');
const cors = require('cors');
const applicationRoutes = require('./routes/applicationRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// The Express app lives here (separate from server.js) so tests can import it.
const app = express();

// Only the client's origin may call the API (CLIENT_ORIGIN is optional).
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Simple check that the server is up.
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/applications', applicationRoutes);

// These two must come last.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
