import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:4000/tasks";

// ── API helpers ──────────────────────────────────────────────────────────────
const api = {
  getAll: () => fetch(API_BASE).then((r) => r.json()),
  create: (title) =>
    fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    }).then((r) => r.json()),
  update: (id, fields) =>
    fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    }).then((r) => r.json()),
  delete: (id) =>
    fetch(`${API_BASE}/${id}`, { method: "DELETE" }).then((r) => r.json()),
};

// ── Icons ────────────────────────────────────────────────────────────────────
const CheckIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
    <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const TrashIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
    <path d="M2 4h12M6 4V2h4v2M5 4l.5 9h5L11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const EditIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" width="13" height="13">
    <path d="M11 2l3 3-8 8H3v-3L11 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" width="13" height="13">
    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
const SaveIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" width="13" height="13">
    <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ── Sub-components ───────────────────────────────────────────────────────────
function AddTaskForm({ onAdd, loading }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!title.trim()) { setError("Task title cannot be empty."); return; }
    if (title.trim().length > 200) { setError("Title must be under 200 characters."); return; }
    setError("");
    const ok = await onAdd(title.trim());
    if (ok) setTitle("");
  };

  return (
    <div style={styles.formCard}>
      <p style={styles.formLabel}>New task</p>
      <div style={styles.formRow}>
        <input
          style={{ ...styles.input, ...(error ? styles.inputError : {}) }}
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => { setTitle(e.target.value); if (error) setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          maxLength={201}
          disabled={loading}
        />
        <button
          style={{ ...styles.addBtn, ...(loading ? styles.btnDisabled : {}) }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Adding…" : "+ Add"}
        </button>
      </div>
      {error && <p style={styles.fieldError}>{error}</p>}
    </div>
  );
}

function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(task.title);
  const [busy, setBusy] = useState(false);

  const saveEdit = async () => {
    if (!editVal.trim() || editVal.trim() === task.title) { setEditing(false); setEditVal(task.title); return; }
    setBusy(true);
    await onEdit(task.id, editVal.trim());
    setBusy(false);
    setEditing(false);
  };

  const cancelEdit = () => { setEditing(false); setEditVal(task.title); };

  return (
    <div style={{ ...styles.taskRow, ...(task.completed ? styles.taskRowDone : {}) }}>
      {/* Checkbox */}
      <button
        style={{ ...styles.checkbox, ...(task.completed ? styles.checkboxDone : {}) }}
        onClick={() => onToggle(task.id, !task.completed)}
        title={task.completed ? "Mark incomplete" : "Mark complete"}
      >
        {task.completed && <CheckIcon />}
      </button>

      {/* Title / edit input */}
      <div style={styles.taskBody}>
        {editing ? (
          <input
            style={styles.editInput}
            value={editVal}
            onChange={(e) => setEditVal(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") cancelEdit(); }}
            autoFocus
            maxLength={201}
          />
        ) : (
          <span style={{ ...styles.taskTitle, ...(task.completed ? styles.taskTitleDone : {}) }}>
            {task.title}
          </span>
        )}
        <span style={styles.taskDate}>{new Date(task.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
      </div>

      {/* Actions */}
      <div style={styles.taskActions}>
        {editing ? (
          <>
            <button style={{ ...styles.iconBtn, ...styles.saveBtn }} onClick={saveEdit} disabled={busy} title="Save"><SaveIcon /></button>
            <button style={{ ...styles.iconBtn, ...styles.cancelBtn }} onClick={cancelEdit} title="Cancel"><CloseIcon /></button>
          </>
        ) : (
          <>
            {!task.completed && (
              <button style={{ ...styles.iconBtn, ...styles.editBtn }} onClick={() => setEditing(true)} title="Edit"><EditIcon /></button>
            )}
            <button style={{ ...styles.iconBtn, ...styles.deleteBtn }} onClick={() => onDelete(task.id)} title="Delete"><TrashIcon /></button>
          </>
        )}
      </div>
    </div>
  );
}

function FilterBar({ filter, setFilter, counts }) {
  const filters = [
    { key: "all", label: `All (${counts.all})` },
    { key: "active", label: `Active (${counts.active})` },
    { key: "completed", label: `Done (${counts.completed})` },
  ];
  return (
    <div style={styles.filterBar}>
      {filters.map((f) => (
        <button
          key={f.key}
          style={{ ...styles.filterBtn, ...(filter === f.key ? styles.filterBtnActive : {}) }}
          onClick={() => setFilter(f.key)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addLoading, setAddLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  // Fetch all tasks
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAll();
      if (res.success) setTasks(res.data);
      else setError("Failed to load tasks.");
    } catch {
      setError("Cannot reach the server. Make sure the backend is running on port 4000.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Add task
  const handleAdd = async (title) => {
    setAddLoading(true);
    try {
      const res = await api.create(title);
      if (res.success) { setTasks((prev) => [...prev, res.data]); return true; }
      else setError(res.error || "Failed to create task.");
    } catch {
      setError("Failed to create task. Is the backend running?");
    } finally {
      setAddLoading(false);
    }
    return false;
  };

  // Toggle complete
  const handleToggle = async (id, completed) => {
    try {
      const res = await api.update(id, { completed });
      if (res.success) setTasks((prev) => prev.map((t) => (t.id === id ? res.data : t)));
      else setError(res.error || "Failed to update task.");
    } catch {
      setError("Failed to update task.");
    }
  };

  // Edit title
  const handleEdit = async (id, title) => {
    try {
      const res = await api.update(id, { title });
      if (res.success) setTasks((prev) => prev.map((t) => (t.id === id ? res.data : t)));
      else setError(res.error || "Failed to update task.");
    } catch {
      setError("Failed to update task.");
    }
  };

  // Delete
  const handleDelete = async (id) => {
    try {
      const res = await api.delete(id);
      if (res.success) setTasks((prev) => prev.filter((t) => t.id !== id));
      else setError(res.error || "Failed to delete task.");
    } catch {
      setError("Failed to delete task.");
    }
  };

  // Filter logic
  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const counts = {
    all: tasks.length,
    active: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <header style={styles.header}>
          <div style={styles.headerAccent} />
          <h1 style={styles.title}>Task Manager</h1>
          <p style={styles.subtitle}>Stay organised, ship faster.</p>
        </header>

        {/* Global error */}
        {error && (
          <div style={styles.errorBanner}>
            <span>{error}</span>
            <button style={styles.errorClose} onClick={() => setError("")}><CloseIcon /></button>
          </div>
        )}

        {/* Add form */}
        <AddTaskForm onAdd={handleAdd} loading={addLoading} />

        {/* Filter bar */}
        <FilterBar filter={filter} setFilter={setFilter} counts={counts} />

        {/* Task list */}
        <div style={styles.list}>
          {loading ? (
            <div style={styles.stateBox}>
              <span style={styles.spinner} />
              <p style={styles.stateText}>Loading tasks…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={styles.stateBox}>
              <p style={styles.emptyEmoji}>{filter === "completed" ? "🎉" : "📋"}</p>
              <p style={styles.stateText}>
                {filter === "completed" ? "Nothing completed yet." : filter === "active" ? "No active tasks — you're all caught up!" : "No tasks yet. Add one above!"}
              </p>
            </div>
          ) : (
            filtered.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))
          )}
        </div>

        {/* Footer stats */}
        {!loading && tasks.length > 0 && (
          <p style={styles.stats}>
            {counts.active} remaining · {counts.completed} completed
          </p>
        )}
      </div>
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f0f13 0%, #1a1a2e 50%, #16213e 100%)",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: "48px 16px 80px",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },
  container: {
    width: "100%",
    maxWidth: 560,
  },
  header: {
    marginBottom: 32,
    position: "relative",
  },
  headerAccent: {
    width: 40,
    height: 4,
    borderRadius: 2,
    background: "linear-gradient(90deg, #6c63ff, #48cae4)",
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    color: "#f0f0f5",
    margin: "0 0 6px",
    letterSpacing: "-0.5px",
  },
  subtitle: {
    fontSize: 14,
    color: "#6b6b80",
    margin: 0,
  },
  formCard: {
    background: "#1e1e2e",
    border: "1px solid #2a2a3d",
    borderRadius: 14,
    padding: "20px 20px 16px",
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#6b6b80",
    margin: "0 0 10px",
  },
  formRow: {
    display: "flex",
    gap: 8,
  },
  input: {
    flex: 1,
    background: "#12121c",
    border: "1.5px solid #2e2e44",
    borderRadius: 8,
    padding: "10px 14px",
    fontSize: 14,
    color: "#f0f0f5",
    outline: "none",
    transition: "border-color 0.15s",
  },
  inputError: {
    borderColor: "#e05252",
  },
  addBtn: {
    background: "linear-gradient(135deg, #6c63ff, #48cae4)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "10px 18px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "opacity 0.15s",
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
  fieldError: {
    fontSize: 12,
    color: "#e05252",
    margin: "8px 0 0",
  },
  filterBar: {
    display: "flex",
    gap: 4,
    marginBottom: 12,
  },
  filterBtn: {
    background: "transparent",
    border: "1.5px solid #2a2a3d",
    borderRadius: 20,
    padding: "5px 14px",
    fontSize: 12,
    color: "#6b6b80",
    cursor: "pointer",
    fontWeight: 500,
    transition: "all 0.15s",
  },
  filterBtnActive: {
    background: "#6c63ff22",
    borderColor: "#6c63ff",
    color: "#a89cff",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  taskRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "#1e1e2e",
    border: "1px solid #2a2a3d",
    borderRadius: 12,
    padding: "14px 14px",
    transition: "border-color 0.15s, opacity 0.2s",
  },
  taskRowDone: {
    opacity: 0.6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    border: "2px solid #3a3a55",
    background: "transparent",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    color: "#fff",
    padding: 0,
    transition: "all 0.15s",
  },
  checkboxDone: {
    background: "linear-gradient(135deg, #6c63ff, #48cae4)",
    borderColor: "transparent",
  },
  taskBody: {
    flex: 1,
    minWidth: 0,
  },
  taskTitle: {
    display: "block",
    fontSize: 14,
    color: "#dcdcf0",
    fontWeight: 500,
    wordBreak: "break-word",
  },
  taskTitleDone: {
    textDecoration: "line-through",
    color: "#555570",
  },
  taskDate: {
    fontSize: 11,
    color: "#4a4a62",
    marginTop: 2,
    display: "block",
  },
  editInput: {
    width: "100%",
    background: "#12121c",
    border: "1.5px solid #6c63ff",
    borderRadius: 6,
    padding: "5px 10px",
    fontSize: 14,
    color: "#f0f0f5",
    outline: "none",
    boxSizing: "border-box",
  },
  taskActions: {
    display: "flex",
    gap: 4,
    flexShrink: 0,
  },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    border: "1px solid transparent",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.15s",
    padding: 0,
  },
  editBtn: {
    background: "#2a2a3d",
    color: "#8882cc",
    borderColor: "#35354f",
  },
  deleteBtn: {
    background: "#2e1e1e",
    color: "#cc6666",
    borderColor: "#3e2a2a",
  },
  saveBtn: {
    background: "#1a2e1e",
    color: "#66cc88",
    borderColor: "#2a3e2e",
  },
  cancelBtn: {
    background: "#2a2a3d",
    color: "#8882cc",
    borderColor: "#35354f",
  },
  stateBox: {
    textAlign: "center",
    padding: "48px 20px",
    background: "#1e1e2e",
    border: "1px dashed #2a2a3d",
    borderRadius: 12,
  },
  stateText: {
    color: "#4a4a62",
    fontSize: 14,
    margin: "8px 0 0",
  },
  emptyEmoji: {
    fontSize: 32,
    margin: "0 0 8px",
  },
  spinner: {
    display: "inline-block",
    width: 20,
    height: 20,
    border: "2px solid #2a2a3d",
    borderTop: "2px solid #6c63ff",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  errorBanner: {
    background: "#2e1e1e",
    border: "1px solid #5c2e2e",
    borderRadius: 10,
    padding: "12px 16px",
    marginBottom: 16,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: 13,
    color: "#e08080",
  },
  errorClose: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    color: "#cc6666",
    padding: 4,
    display: "flex",
    alignItems: "center",
  },
  stats: {
    textAlign: "center",
    fontSize: 12,
    color: "#3a3a55",
    marginTop: 20,
  },
};
