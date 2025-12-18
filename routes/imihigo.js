const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db/db');

// POST /api/imihigo - create imihigo (can be family-level or member-level)
router.post('/', async (req, res) => {
  const { family_id, member_id, title, description, target_date } = req.body;
  if (!family_id || !title) return res.status(400).json({ error: 'family_id and title are required' });
  try {
    const fam = await get('SELECT id FROM families WHERE id = ?', [family_id]);
    if (!fam) return res.status(400).json({ error: 'Invalid family_id' });
    if (member_id) {
      const mem = await get('SELECT id FROM members WHERE id = ?', [member_id]);
      if (!mem) return res.status(400).json({ error: 'Invalid member_id' });
    }
    const result = await run(`INSERT INTO imihigo (family_id, member_id, title, description, target_date)
      VALUES (?, ?, ?, ?, ?)`, [family_id, member_id, title, description, target_date]);
    const i = await get('SELECT * FROM imihigo WHERE id = ?', [result.id]);
    res.status(201).json(i);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/imihigo?family_id=xx
router.get('/', async (req, res) => {
  try {
    const { family_id } = req.query;
    if (family_id) {
      const rows = await all('SELECT * FROM imihigo WHERE family_id = ? ORDER BY created_at DESC', [family_id]);
      return res.json(rows);
    }
    const rows = await all('SELECT * FROM imihigo ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/imihigo/:id - update imihigo (protected - admin/intore)
const { requireAuth, requireRole } = require('../middleware/auth');
router.put('/:id', requireAuth, requireRole(['admin','intore']), async (req, res) => {
  const { id } = req.params;
  const { status, title, description, target_date, member_id } = req.body;
  try {
    const i = await get('SELECT * FROM imihigo WHERE id = ?', [id]);
    if (!i) return res.status(404).json({ error: 'Not found' });
    // validate member_id if provided
    if (member_id) {
      const mem = await get('SELECT * FROM members WHERE id = ?', [member_id]);
      if (!mem) return res.status(400).json({ error: 'Invalid member_id' });
    }
    await run('UPDATE imihigo SET status = COALESCE(?, status), title = COALESCE(?, title), description = COALESCE(?, description), target_date = COALESCE(?, target_date), member_id = COALESCE(?, member_id) WHERE id = ?', [status, title, description, target_date, member_id, id]);
    const updated = await get('SELECT * FROM imihigo WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/imihigo/:id - delete imihigo (admin/intore)
router.delete('/:id', requireAuth, requireRole(['admin','intore']), async (req, res) => {
  const { id } = req.params;
  try {
    const i = await get('SELECT * FROM imihigo WHERE id = ?', [id]);
    if (!i) return res.status(404).json({ error: 'Not found' });
    await run('DELETE FROM imihigo WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
