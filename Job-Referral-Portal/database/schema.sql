
const router = require('express').Router();
const db = require('../db');
const { authenticate, allowRoles } = require('../middleware/auth');

// Candidate applies for a job
router.post('/', authenticate, allowRoles('candidate'), async (req, res, next) => {
  try {
    const { job_id, resume_url, cover_note } = req.body;

    if (!job_id) {
      return res.status(400).json({ message: 'job_id is required' });
    }

    const result = await db.query(
      `INSERT INTO applications
       (candidate_id, job_id, resume_url, cover_note)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, job_id, resume_url || null, cover_note || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        message: 'You have already applied for this job'
      });
    }

    if (err.code === '23503') {
      return res.status(404).json({ message: 'Job not found' });
    }

    next(err);
  }
});

// Candidate views own applications
router.get('/mine', authenticate, allowRoles('candidate'), async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT a.id, a.status, a.applied_at, j.title, j.company
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.candidate_id = $1
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Recruiter views applications for their own jobs
router.get('/all', authenticate, allowRoles('recruiter'), async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT
        a.id,
        a.status,
        a.applied_at,
        a.resume_url,
        a.cover_note,
        u.name AS candidate_name,
        u.email AS candidate_email,
        j.title AS job_title,
        j.company
       FROM applications a
       JOIN users u ON u.id = a.candidate_id
       JOIN jobs j ON j.id = a.job_id
       WHERE j.recruiter_id = $1
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Recruiter updates application status
router.patch('/:id/status', authenticate, allowRoles('recruiter'), async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'Applied',
      'Under Review',
      'Shortlisted',
      'Rejected',
      'Hired'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status' });
    }

    const result = await db.query(
      `UPDATE applications a
       SET status = $1
       FROM jobs j
       WHERE a.job_id = j.id
       AND a.id = $2
       AND j.recruiter_id = $3
       RETURNING a.id, a.status`,
      [status, req.params.id, req.user.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        message: 'Application not found'
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
