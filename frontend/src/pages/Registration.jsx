import { useState } from 'react'
import axios from 'axios'

export default function Registration() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user'
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    try {
      await axios.post('http://localhost:8000/auth/register', form)
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка регистрации')
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{maxWidth: 400, margin: '2rem auto', display: 'flex', flexDirection: 'column', gap: 12}}>
      <input name="username" value={form.username} onChange={handleChange} placeholder="Username" required />
      <input name="email" value={form.email} onChange={handleChange} placeholder="Email" required />
      <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" required />
      <select name="role" value={form.role} onChange={handleChange}>
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </select>
      <button type="submit">Зарегистрироваться</button>
      {success && <div style={{color:'green'}}>Регистрация успешна!</div>}
      {error && <div style={{color:'red'}}>{error}</div>}
    </form>
  )
}
