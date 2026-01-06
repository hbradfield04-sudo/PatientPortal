// backend/routes/patients.js
const express = require('express');
const router = express.Router();
const db = require('../database');

// GET all patients with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', state = '', general_health = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM patients WHERE 1=1';
    const params = [];
    let paramCount = 1;

    // Add search filter
    if (search) {
      query += ` AND (CAST(id AS TEXT) LIKE $${paramCount} OR state ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    // Add state filter
    if (state) {
      query += ` AND state = $${paramCount}`;
      params.push(state);
      paramCount++;
    }

    // Add general health filter
    if (general_health) {
      query += ` AND general_health = $${paramCount}`;
      params.push(general_health);
      paramCount++;
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*)');
    const countResult = await db.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // Add pagination
    query += ` ORDER BY id LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    res.json({
      patients: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

// GET single patient by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM patients WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch patient' });
  }
});

// GET statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await db.query(`
      SELECT
        COUNT(*) as total_patients,
        ROUND(AVG(age), 1) as avg_age,
        ROUND(AVG(bmi), 1) as avg_bmi,
        ROUND(100.0 * SUM(CASE WHEN heart_disease THEN 1 ELSE 0 END) / COUNT(*), 1) as heart_disease_percent,
        ROUND(100.0 * SUM(CASE WHEN diabetes THEN 1 ELSE 0 END) / COUNT(*), 1) as diabetes_percent,
        ROUND(100.0 * SUM(CASE WHEN stroke THEN 1 ELSE 0 END) / COUNT(*), 1) as stroke_percent
      FROM patients
    `);

    res.json(stats.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// POST create new patient
router.post('/', async (req, res) => {
  try {
    const {
      age, sex, state, general_health, bmi,
      heart_disease, stroke, diabetes, asthma,
      smoking_status, alcohol_consumption, vaccination_status
    } = req.body;

    const result = await db.query(
      `INSERT INTO patients 
       (age, sex, state, general_health, bmi, heart_disease, stroke, 
        diabetes, asthma, smoking_status, alcohol_consumption, vaccination_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [age, sex, state, general_health, bmi, heart_disease, stroke,
       diabetes, asthma, smoking_status, alcohol_consumption, vaccination_status]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create patient' });
  }
});

// PUT update patient
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      age, sex, state, general_health, bmi,
      heart_disease, stroke, diabetes, asthma,
      smoking_status, alcohol_consumption, vaccination_status
    } = req.body;

    const result = await db.query(
      `UPDATE patients 
       SET age=$1, sex=$2, state=$3, general_health=$4, bmi=$5,
           heart_disease=$6, stroke=$7, diabetes=$8, asthma=$9,
           smoking_status=$10, alcohol_consumption=$11, vaccination_status=$12
       WHERE id=$13
       RETURNING *`,
      [age, sex, state, general_health, bmi, heart_disease, stroke,
       diabetes, asthma, smoking_status, alcohol_consumption, vaccination_status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update patient' });
  }
});

// DELETE patient
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM patients WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({ message: 'Patient deleted successfully', id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete patient' });
  }
});

module.exports = router;