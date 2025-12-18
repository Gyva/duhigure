const express = require('express');
const router = express.Router();
const { all, get } = require('../db/db');
const { requireAuth, requireRole } = require('../middleware/auth');

// GET /api/admin/families - list families with members + imihigo (admin only)
router.get('/families', requireAuth, requireRole(['admin','intore']), async (req, res) => {
  try {
    const families = await all('SELECT * FROM families ORDER BY created_at DESC');
    const result = [];
    for (const f of families) {
      const members = await all('SELECT * FROM members WHERE family_id = ?', [f.id]);
      const imihigo = await all('SELECT * FROM imihigo WHERE family_id = ?', [f.id]);
      result.push({ ...f, members, imihigo });
    }
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;