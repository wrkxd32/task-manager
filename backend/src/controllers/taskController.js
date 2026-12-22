const pool = require('../config/db');
const { analyzeTaskText } = require('../services/pythonClient');

const STATUSES = ['new', 'in_progress', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

async function listTasks(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, title, description, status, priority, category, created_at
       FROM tasks
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('listTasks error', err);
    res.status(500).json({ error: 'Ошибка получения задач' });
  }
}

async function createTask(req, res) {
  try {
    const { title, description } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Поле title обязательно' });
    }

    const cleanTitle = String(title).trim();
    const cleanDescription = description ? String(description) : '';

    const analysis = await analyzeTaskText(`${cleanTitle} ${cleanDescription}`);
    const priority = PRIORITIES.includes(analysis.priority) ? analysis.priority : 'medium';
    const category = analysis.category || 'general';

    const result = await pool.query(
      `INSERT INTO tasks (user_id, title, description, priority, category)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, description, status, priority, category, created_at`,
      [req.user.id, cleanTitle, cleanDescription, priority, category]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('createTask error', err);
    res.status(500).json({ error: 'Ошибка создания задачи' });
  }
}

async function updateTask(req, res) {
  try {
    const taskId = Number(req.params.id);
    const { status } = req.body || {};

    if (!Number.isInteger(taskId) || taskId <= 0) {
      return res.status(400).json({ error: 'Некорректный id задачи' });
    }

    if (!STATUSES.includes(status)) {
      return res.status(400).json({
        error: `status должен быть одним из: ${STATUSES.join(', ')}`,
      });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET status = $1
       WHERE id = $2 AND user_id = $3
       RETURNING id, title, description, status, priority, category, created_at`,
      [status, taskId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('updateTask error', err);
    res.status(500).json({ error: 'Ошибка обновления задачи' });
  }
}

async function deleteTask(req, res) {
  try {
    const taskId = Number(req.params.id);

    if (!Number.isInteger(taskId) || taskId <= 0) {
      return res.status(400).json({ error: 'Некорректный id задачи' });
    }

    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [taskId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }

    res.status(204).send();
  } catch (err) {
    console.error('deleteTask error', err);
    res.status(500).json({ error: 'Ошибка удаления задачи' });
  }
}

module.exports = { listTasks, createTask, updateTask, deleteTask, STATUSES, PRIORITIES };
