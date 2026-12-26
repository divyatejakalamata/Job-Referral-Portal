const router = require('express').Router();
const db = require('../db');
const { authenticate, allowRoles } = require('../middleware/auth');

router.post('/', authenticate, allowRoles('employee'), async (req, res, next) => {
  try {
    const { job_id, candidate_name, candidate_email, resume_url, note } = req.body;
    if (!job_id || !candidate_name || !candidate_email) {
      return res.status(400).json({ message: 'Job, candidate name and candidate email are required' });
    }
    const result = await db.query(
      'INSERT INTO referrals (employee_id,job_id,candidate_name,candidate_email,resume_url,note) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,job_id,candidate_name,status,created_at',
      [req.user.id,job_id,candidate_name,candidate_email.toLowerCase(),resume_url || null,note || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

router.get('/mine', authenticate, allowRoles('employee'), async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT r.id,r.candidate_name,r.status,r.created_at,j.title AS job_title FROM referrals r JOIN jobs j ON j.id=r.job_id WHERE r.employee_id=$1 ORDER BY r.created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
});

module.exports = router;
