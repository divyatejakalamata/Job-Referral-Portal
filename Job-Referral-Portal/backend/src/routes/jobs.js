const router = require('express').Router();
const db = require('../db');
const { authenticate, allowRoles } = require('../middleware/auth');

router.get('/', async (_req, res, next) => {
  try {
    const result = await db.query("SELECT j.*, u.name AS recruiter_name FROM jobs j JOIN users u ON u.id=j.recruiter_id WHERE j.is_active=true ORDER BY j.created_at DESC");
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.post('/', authenticate, allowRoles('recruiter'), async (req, res, next) => {
  try {
    const { title, company, location, description, employment_type } = req.body;
    if (!title || !company || !description) return res.status(400).json({ message: 'Title, company and description are required' });
    const result = await db.query(
      'INSERT INTO jobs (recruiter_id,title,company,location,description,employment_type) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [req.user.id,title,company,location || null,description,employment_type || 'Full-time']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
