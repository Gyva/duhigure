const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db/db');
const { requireAuth, requireRole } = require('../middleware/auth');

// POST /api/members - add member
router.post('/', async (req, res) => {
  const { family_id, first_name, last_name, dob, gender, role_in_family } = req.body;
  if (!family_id || !first_name) return res.status(400).json({ error: 'family_id and first_name are required' });
  try {
    // ensure family exists
    const fam = await get('SELECT id FROM families WHERE id = ?', [family_id]);
    if (!fam) return res.status(400).json({ error: 'Invalid family_id' });
    const result = await run(`INSERT INTO members (family_id, first_name, last_name, dob, gender, role_in_family)
      VALUES (?, ?, ?, ?, ?, ?)`, [family_id, first_name, last_name, dob, gender, role_in_family]);
    const m = await get('SELECT * FROM members WHERE id = ?', [result.id]);
    res.status(201).json(m);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/members?family_id=xx
router.get('/', async (req, res) => {
  try {
    const { family_id } = req.query;
    if (family_id) {
      const rows = await all('SELECT * FROM members WHERE family_id = ? ORDER BY created_at DESC', [family_id]);
      return res.json(rows);
    }
    const rows = await all('SELECT * FROM members ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/members/:id - update member (admin/intore)
router.put('/:id', requireAuth, requireRole(['admin','intore']), async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, dob, gender, role_in_family } = req.body;
  try {
    const m = await get('SELECT * FROM members WHERE id = ?', [id]);
    if (!m) return res.status(404).json({ error: 'Not found' });
    await run('UPDATE members SET first_name = ?, last_name = ?, dob = ?, gender = ?, role_in_family = ? WHERE id = ?', [first_name || m.first_name, last_name || m.last_name, dob || m.dob, gender || m.gender, role_in_family || m.role_in_family, id]);
    const updated = await get('SELECT * FROM members WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/members/:id - delete member (admin/intore)
router.delete('/:id', requireAuth, requireRole(['admin','intore']), async (req, res) => {
  const { id } = req.params;
  try {
    const m = await get('SELECT * FROM members WHERE id = ?', [id]);
    if (!m) return res.status(404).json({ error: 'Not found' });
    await run('DELETE FROM members WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
