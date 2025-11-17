import { useEffect, useState } from "react";
import "./App.css";

const makeEmptyPost = () => ({ title: "", author: "", body: "" });

function Post({ title, author, body, date, onEdit, onDelete, disableActions, isDeleting }) {
  const pretty = date ? new Date(date).toLocaleString() : "";
  return (
    <article className="post-card">
      <div className="post-heading">
        <h3>{title}</h3>
        <div className="post-meta">
          <span>by {author}</span>
          {pretty && <span>• {pretty}</span>}
        </div>
      </div>
      <p className="post-body">{body}</p>
      <div className="post-actions">
        <button className="button secondary" onClick={onEdit} disabled={disableActions}>
          Editar
        </button>
        <button className="button danger" onClick={onDelete} disabled={disableActions || isDeleting}>
          {isDeleting ? "Eliminando..." : "Eliminar"}
        </button>
      </div>
    </article>
  );
}

function App() {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState(makeEmptyPost);
  const [editingId, setEditingId] = useState(null);
  const [editingForm, setEditingForm] = useState(makeEmptyPost);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchPosts = async () => {
    try {
      const response = await fetch("/api/posts");
      if (!response.ok) throw new Error("Failed to fetch posts");
      const data = await response.json();
      setPosts(data);
    } catch (e) {
      console.error(e);
      alert("Error fetching posts");
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleChange = (setter) => (e) => {
    const { name, value } = e.target;
    setter((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) throw new Error("Create failed");
      setForm(makeEmptyPost());
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert("Failed to create post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (post) => {
    setEditingId(post._id);
    setEditingForm({ title: post.title ?? "", author: post.author ?? "", body: post.body ?? "" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingForm(makeEmptyPost());
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingForm)
      });
      if (!res.ok) throw new Error("Update failed");
      cancelEdit();
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert("Failed to update post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this post? This action cannot be undone.")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert("Failed to delete post");
    } finally {
      setDeletingId(null);
    }
  };

  const isEditing = Boolean(editingId);
  const currentForm = isEditing ? editingForm : form;
  const currentChange = isEditing ? handleChange(setEditingForm) : handleChange(setForm);
  const handleSubmit = isEditing ? submitEdit : handleCreate;
  const primaryLabel = isEditing ? (isSubmitting ? "Saving..." : "Save Changes") : (isSubmitting ? "Publishing..." : "Publish");

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Welcome back</p>
        <h1>Posts</h1>
        <p className="subtitle">Manage your posts in MongoDB with just a few clicks.</p>
      </header>

      <section className="form-card">
        <h2>{isEditing ? "Editar post" : "Create New Post"}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            Título
            <input className="text-input" name="title" value={currentForm.title} onChange={currentChange} placeholder="Ej. Web II" required />
          </label>
          <label>
            Autor
            <input className="text-input" name="author" value={currentForm.author} onChange={currentChange} placeholder="Ej. Alexa Hawkins" required />
          </label>
          <label className="full-width">
            Contenido
            <textarea className="text-area" name="body" value={currentForm.body} onChange={currentChange} placeholder="Homework" rows={4} required />
          </label>
          <div className="form-actions full-width">
            <button className="button primary" type="submit" disabled={isSubmitting}>
              {primaryLabel}
            </button>
            {isEditing && (
              <button className="button ghost" type="button" onClick={cancelEdit} disabled={isSubmitting}>
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="posts-section">
        <div className="section-header">
          <h2>Latest posts</h2>
          <span className="badge">{posts.length}</span>
        </div>

        {posts.length > 0 ? (
          <div className="posts-list">
            {posts.map((p) => (
              <Post
                key={p._id}
                title={p.title}
                author={p.author}
                body={p.body}
                date={p.date}
                onEdit={() => startEdit(p)}
                onDelete={() => handleDelete(p._id)}
                disableActions={isSubmitting && editingId === p._id}
                isDeleting={deletingId === p._id}
              />
            ))}
          </div>
        ) : (
          <p className="empty-state">No posts yet. Create the first one!</p>
        )}
      </section>
    </div>
  );
}

export default App;
