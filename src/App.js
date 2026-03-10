import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'https://to-do-backend-szjt.onrender.com/api/todos';

function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [editingId, setEditingId] = useState(null);

  // FETCH: Get all todos when component mounts
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching todos from backend...');
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Todos received:', data);
      setTodos(data);
      setError(null);
    } catch (err) {
      console.error('❌ Error fetching todos:', err);
      setError('Failed to load todos. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  // CREATE: Add new todo
  const handleAddTodo = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim()) {
      alert('Please enter a todo');
      return;
    }

    try {
      console.log('📤 Sending new todo to backend...');
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: inputValue })
      });

      if (!response.ok) {
        throw new Error('Failed to create todo');
      }

      const newTodo = await response.json();
      console.log('✅ Todo created:', newTodo);
      
      setTodos([...todos, newTodo]);
      setInputValue('');
    } catch (err) {
      console.error('❌ Error creating todo:', err);
      alert('Failed to add todo');
    }
  };

  // UPDATE: Toggle todo completion
  const handleToggleTodo = async (id, completed) => {
    try {
      console.log(`🔄 Updating todo ${id}...`);
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ completed: !completed })
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      const updated = await response.json();
      console.log('✅ Todo updated:', updated);
      
      setTodos(todos.map(t => t.id === id ? updated : t));
    } catch (err) {
      console.error('❌ Error updating todo:', err);
      alert('Failed to update todo');
    }
  };

  // UPDATE: Edit todo text
  const handleEditTodo = async (id, newText) => {
    try {
      console.log(`🔄 Editing todo ${id}...`);
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: newText })
      });

      if (!response.ok) {
        throw new Error('Failed to edit todo');
      }

      const updated = await response.json();
      console.log('✅ Todo edited:', updated);
      
      setTodos(todos.map(t => t.id === id ? updated : t));
      setEditingId(null);
    } catch (err) {
      console.error('❌ Error editing todo:', err);
      alert('Failed to edit todo');
    }
  };

  // DELETE: Remove todo
  const handleDeleteTodo = async (id) => {
    if (!window.confirm('Are you sure?')) return;

    try {
      console.log(`🗑️  Deleting todo ${id}...`);
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }

      console.log('✅ Todo deleted');
      setTodos(todos.filter(t => t.id !== id));
    } catch (err) {
      console.error('❌ Error deleting todo:', err);
      alert('Failed to delete todo');
    }
  };

  if (loading) {
    return <div className="container"><p className="loading">⏳ Loading todos...</p></div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">
          <p>❌ {error}</p>
          <button onClick={fetchTodos}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>📝 My Todo App</h1>
        <p className="subtitle">Frontend ↔ Backend Communication Demo</p>

        {/* Add Todo Form */}
        <form onSubmit={handleAddTodo} className="form">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add a new todo..."
            className="input"
          />
          <button type="submit" className="btn btn-primary">
            Add Todo
          </button>
        </form>

        {/* Todo Count */}
        <p className="count">
          Total: {todos.length} | Completed: {todos.filter(t => t.completed).length}
        </p>

        {/* Todo List */}
        {todos.length === 0 ? (
          <p className="empty">No todos yet. Add one to get started! 🚀</p>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggleTodo(todo.id, todo.completed)}
                  className="checkbox"
                />
                
                {editingId === todo.id ? (
                  <input
                    type="text"
                    defaultValue={todo.text}
                    autoFocus
                    onBlur={(e) => handleEditTodo(todo.id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleEditTodo(todo.id, e.target.value);
                      } else if (e.key === 'Escape') {
                        setEditingId(null);
                      }
                    }}
                    className="edit-input"
                  />
                ) : (
                  <span className="todo-text">{todo.text}</span>
                )}

                <div className="buttons">
                  <button
                    className="btn btn-small btn-edit"
                    onClick={() => setEditingId(todo.id)}
                  >
                    ✎ Edit
                  </button>
                  <button
                    className="btn btn-small btn-delete"
                    onClick={() => handleDeleteTodo(todo.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Console Info */}
      <div className="info">
        <p>💡 Open your browser's Developer Console (F12) to see API requests</p>
      </div>
    </div>
  );
}

export default TodoApp;
