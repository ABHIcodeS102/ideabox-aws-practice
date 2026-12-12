import { useEffect, useState } from 'react'
import './App.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const emptyForm = {
  title: '',
  description: '',
  category: 'Campus',
}

function App() {
  const [ideas, setIdeas] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadIdeas() {
      try {
        const response = await fetch(`${API_URL}/ideas`)

        if (!response.ok) {
          throw new Error('Could not load ideas')
        }

        const data = await response.json()
        setIdeas(data)
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }

    loadIdeas()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/ideas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        throw new Error('Could not create the idea')
      }

      const newIdea = await response.json()

      setIdeas((currentIdeas) => [...currentIdeas, newIdea])
      setForm(emptyForm)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function deleteIdea(ideaId) {
    setError('')

    try {
      const response = await fetch(`${API_URL}/ideas/${ideaId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Could not delete the idea')
      }

      setIdeas((currentIdeas) =>
        currentIdeas.filter((idea) => idea.id !== ideaId),
      )
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">AWS CodeQuest Practice</p>
        <h1>IdeaBox</h1>
        <p className="subtitle">
          Capture useful ideas and turn them into possibilities.
        </p>
      </header>

      {error && <div className="error-message">{error}</div>}

      <section className="workspace">
        <form className="idea-form" onSubmit={handleSubmit}>
          <h2>Submit an idea</h2>

          <label>
            Title
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Give your idea a name"
              minLength="2"
              maxLength="100"
              required
            />
          </label>

          <label>
            Category
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option>Campus</option>
              <option>Technology</option>
              <option>Environment</option>
              <option>Healthcare</option>
              <option>Other</option>
            </select>
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="What problem does your idea solve?"
              minLength="5"
              maxLength="500"
              rows="6"
              required
            />
          </label>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit idea'}
          </button>
        </form>

        <section className="ideas-section">
          <div className="ideas-heading">
            <h2>Submitted ideas</h2>
            <span>{ideas.length}</span>
          </div>

          {loading && <p className="status">Loading ideas…</p>}

          {!loading && ideas.length === 0 && (
            <div className="empty-state">
              <h3>No ideas yet</h3>
              <p>Submit your first idea using the form.</p>
            </div>
          )}

          <div className="idea-list">
            {ideas.map((idea) => (
              <article className="idea-card" key={idea.id}>
                <div className="card-top">
                  <span className="category">{idea.category}</span>

                  <button
                    className="delete-button"
                    type="button"
                    onClick={() => deleteIdea(idea.id)}
                  >
                    Delete
                  </button>
                </div>

                <h3>{idea.title}</h3>
                <p>{idea.description}</p>

                <small>
                  {new Date(idea.created_at).toLocaleString()}
                </small>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  )
}

export default App