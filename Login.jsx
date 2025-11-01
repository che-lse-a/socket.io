import React, { useState } from 'react'
import axios from 'axios'

export default function Login({ onLogin }){
  const [name, setName] = useState('')
  const [pass, setPass] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e){
    e && e.preventDefault()
    setLoading(true)
    try{
      const url = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000'
      const res = await axios.post(url + '/auth/login', { username: name, password: pass })
      onLogin({ token: res.data.token, userId: res.data.user.userId, username: res.data.user.username })
    }catch(err){
      // try register if login failed
      try{
        const url = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000'
        const reg = await axios.post(url + '/auth/register', { username: name, password: pass })
        onLogin({ token: reg.data.token, userId: reg.data.user.userId, username: reg.data.user.username })
      }catch(e){
        alert('Login/Register failed: make sure local server + MongoDB are running. Or use seeded accounts (alice/bob/charlie) with password alicepass/bobpass/charliepass')
      }
    }finally{ setLoading(false) }
  }

  return (
    <div style={{padding:20}}>
      <h2>Login / Register</h2>
      <input placeholder='username' value={name} onChange={e=>setName(e.target.value)} /><br/>
      <input placeholder='password' type='password' value={pass} onChange={e=>setPass(e.target.value)} /><br/>
      <button onClick={handleRegister} disabled={!name||!pass||loading}>Login / Register</button>
      <p>Or use seeded accounts: alice/bob/charlie (passwords: alicepass, bobpass, charliepass)</p>
    </div>
  )
}
