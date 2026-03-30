import { useState, useEffect } from 'react';
import { getTasks, createTask, updateTask, deleteTask } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', status: 'pending', priority: 'medium' });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const fetchTasks = async () => {
    try {
      const res = await getTasks();
      setTasks(res.data.data);
    } catch {
      showMsg('Failed to fetch tasks.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await updateTask(editId, form);
        showMsg('Task updated!');
        setEditId(null);
      } else {
        await createTask(form);
        showMsg('Task created!');
      }
      setForm({ title: '', description: '', status: 'pending', priority: 'medium' });
      fetchTasks();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Error saving task.', 'error');
    }
  };

  const handleEdit = (task) => {
    setEditId(task.id);
    setForm({ title: task.title, description: task.description || '', status: task.status, priority: task.priority });
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      showMsg('Task deleted.');
      fetchTasks();
    } catch {
      showMsg('Error deleting task.', 'error');
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const statusColor = { pending: '#e17055', 'in-progress': '#fdcb6e', completed: '#00b894' };
  const priorityColor = { low: '#74b9ff', medium: '#a29bfe', high: '#d63031' };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>Task Manager</h1>
          <p style={styles.headerSub}>Welcome, {user.name} &nbsp;·&nbsp; <span style={{ textTransform: 'capitalize' }}>{user.role}</span></p>
        </div>
        <button style={styles.logoutBtn} onClick={logout}>Logout</button>
      </div>

      <div style={styles.main}>
        {/* Message banner */}
        {message.text && (
          <div style={{ ...styles.msg, background: message.type === 'error' ? '#fff0f0' : '#f0fff4', color: message.type === 'error' ? '#d63031' : '#00b894', border: `1px solid ${message.type === 'error' ? '#ffd0d0' : '#b2dfdb'}` }}>
            {message.text}
          </div>
        )}

        {/* Task Form */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>{editId ? '✏️ Edit Task' : '➕ New Task'}</h3>
          <form onSubmit={handleSubmit}>
            <input style={styles.input} placeholder="Task title *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            <textarea style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }} placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <div style={{ display: 'flex', gap: '12px' }}>
              <select style={{ ...styles.input, flex: 1 }} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select style={{ ...styles.input, flex: 1 }} value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button style={styles.btn} type="submit">{editId ? 'Update Task' : 'Create Task'}</button>
              {editId && <button style={{ ...styles.btn, background: '#636e72' }} type="button" onClick={() => { setEditId(null); setForm({ title: '', description: '', status: 'pending', priority: 'medium' }); }}>Cancel</button>}
            </div>
          </form>
        </div>

        {/* Task List */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Tasks ({tasks.length})</h3>
          {loading ? <p style={{ color: '#888' }}>Loading...</p> : tasks.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', padding: '20px' }}>No tasks yet. Create your first one!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tasks.map(task => (
                <div key={task.id} style={styles.taskCard}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '15px' }}>{task.title}</strong>
                      <span style={{ ...styles.badge, background: statusColor[task.status] + '22', color: statusColor[task.status] }}>{task.status}</span>
                      <span style={{ ...styles.badge, background: priorityColor[task.priority] + '22', color: priorityColor[task.priority] }}>{task.priority}</span>
                    </div>
                    {task.description && <p style={{ color: '#666', fontSize: '13px' }}>{task.description}</p>}
                    {task.owner_name && <p style={{ color: '#aaa', fontSize: '12px', marginTop: '4px' }}>Owner: {task.owner_name}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button style={styles.editBtn} onClick={() => handleEdit(task)}>Edit</button>
                    <button style={styles.delBtn} onClick={() => handleDelete(task.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f5f5f5' },
  header: { background: '#6c5ce7', color: '#fff', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: '22px', fontWeight: '700', margin: 0 },
  headerSub: { fontSize: '13px', opacity: 0.85, margin: '2px 0 0' },
  logoutBtn: { padding: '8px 18px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontSize: '13px' },
  main: { maxWidth: '800px', margin: '0 auto', padding: '24px 16px' },
  msg: { padding: '12px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' },
  card: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: '#1a1a2e' },
  input: { width: '100%', padding: '11px', marginBottom: '12px', border: '1px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' },
  btn: { padding: '11px 24px', background: '#6c5ce7', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  taskCard: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '14px 16px', border: '1px solid #eeeeee', borderRadius: '10px', background: '#fafafa' },
  badge: { fontSize: '11px', padding: '2px 8px', borderRadius: '999px', fontWeight: '500' },
  editBtn: { padding: '6px 14px', background: '#f0f0ff', color: '#6c5ce7', border: '1px solid #d0ceff', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' },
  delBtn: { padding: '6px 14px', background: '#fff0f0', color: '#d63031', border: '1px solid #ffd0d0', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' },
};