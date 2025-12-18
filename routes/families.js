const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db/db');
const { requireAuth, requireRole } = require('../middleware/auth');

// POST /api/families - create a family
router.post('/', async (req, res) => {
  const { family_name, village, cell, sector, contact_phone } = req.body;
  if (!family_name) return res.status(400).json({ error: 'family_name is required' });
  try {
    const result = await run(`INSERT INTO families (family_name, village, cell, sector, contact_phone)
      VALUES (?, ?, ?, ?, ?)`, [family_name, village, cell, sector, contact_phone]);
    const f = await get('SELECT * FROM families WHERE id = ?', [result.id]);
    res.status(201).json(f);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/families - list families
router.get('/', async (req, res) => {
  try {
    const rows = await all('SELECT * FROM families ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/families/:id - get family with members and imihigo
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const family = await get('SELECT * FROM families WHERE id = ?', [id]);
    if (!family) return res.status(404).json({ error: 'Not found' });
    const members = await all('SELECT * FROM members WHERE family_id = ?', [id]);
    const imihigo = await all('SELECT * FROM imihigo WHERE family_id = ?', [id]);
    res.json({ ...family, members, imihigo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/families/:id - update family (admin only)
router.put('/:id', requireAuth, requireRole(['admin','intore']), async (req, res) => {
  const { id } = req.params;
  const { family_name, village, cell, sector, contact_phone } = req.body;
  try {
    const f = await get('SELECT * FROM families WHERE id = ?', [id]);
    if (!f) return res.status(404).json({ error: 'Not found' });
    await run('UPDATE families SET family_name = ?, village = ?, cell = ?, sector = ?, contact_phone = ? WHERE id = ?', [family_name || f.family_name, village || f.village, cell || f.cell, sector || f.sector, contact_phone || f.contact_phone, id]);
    const updated = await get('SELECT * FROM families WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/families/:id - delete family (admin only)
router.delete('/:id', requireAuth, requireRole(['admin','intore']), async (req, res) => {
  const { id } = req.params;
  try {
    const f = await get('SELECT * FROM families WHERE id = ?', [id]);
    if (!f) return res.status(404).json({ error: 'Not found' });
    await run('DELETE FROM families WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
