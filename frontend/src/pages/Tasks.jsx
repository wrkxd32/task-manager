import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const STATUSES = [
  { value: 'new', label: 'Новая' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'done', label: 'Готово' },
];

export default function Tasks() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  async function loadTasks() {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks');
      setTasks(data);
    } catch (err) {
      setError('Не удалось загрузить задачи');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    if (!title.trim()) return;

    try {
      const { data } = await api.post('/tasks', {
        title: title.trim(),
        description: description.trim(),
      });
      setTasks([data, ...tasks]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Ошибка создания задачи');
    }
  }

  async function handleStatusChange(id, status) {
    try {
      const { data } = await api.put(`/tasks/${id}`, { status });
      setTasks(tasks.map((t) => (t.id === id ? data : t)));
    } catch (err) {
      setError(err?.response?.data?.error || 'Ошибка изменения статуса');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Удалить задачу?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (err) {
      setError(err?.response?.data?.error || 'Ошибка удаления задачи');
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>AI Task Manager</h1>
        <div className="user-info">
          <span>{user?.email}</span>
          <button onClick={logout}>Выйти</button>
        </div>
      </header>

      <section className="create-form">
        <h2>Новая задача</h2>
        <form onSubmit={handleCreate}>
          <input
            type="text"
            placeholder="Название задачи"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            placeholder="Описание (необязательно)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
          <button type="submit">Создать</button>
        </form>
      </section>

      {error && <div className="error">{error}</div>}

      <section className="tasks-table">
        <h2>Задачи</h2>
        {loading ? (
          <p>Загрузка...</p>
        ) : tasks.length === 0 ? (
          <p>Задач пока нет</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Название</th>
                <th>Статус</th>
                <th>Приоритет</th>
                <th>Категория</th>
                <th>Дата создания</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>
                    <div className="task-title">{task.title}</div>
                    {task.description && (
                      <div className="task-description">{task.description}</div>
                    )}
                  </td>
                  <td>
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className={`priority priority-${task.priority}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td>{task.category}</td>
                  <td>{new Date(task.created_at).toLocaleString('ru-RU')}</td>
                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(task.id)}
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
