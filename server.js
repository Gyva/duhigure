const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { init } = require('./db/db');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/families', require('./routes/families'));
app.use('/api/members', require('./routes/members'));
app.use('/api/imihigo', require('./routes/imihigo'));
app.use('/api/admin', require('./routes/admin'));

// health check
app.get('/api/ping', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;

init().then(() => {
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
    // display url and port
    console.log(`Access the application at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize DB', err);
  process.exit(1);
});
