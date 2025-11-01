import React, { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import axios from 'axios'

export default function ChatRoom({ user }){
  const [socket, setSocket] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [online, setOnline] = useState([])
  const [typingUsers, setTypingUsers] = useState({})
  const room = 'global'
  const endRef = useRef()

  useEffect(()=>{
    const url = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000'
    const s = io(url, { auth: { token: user.token } })
    setSocket(s)

    s.on('connect', ()=> console.log('connected'))
    s.on('messages:page', ({ messages: msgs })=> setMessages(msgs))
    s.on('message:new', (m)=> setMessages(prev=>[...prev, m]))
    s.on('online:list', (list)=> setOnline(list))
    s.on('user:online', ({ userId, online: isOn })=>{
      setOnline(prev => isOn ? Array.from(new Set([...prev, userId])) : prev.filter(x=>x!==userId))
    })
    s.on('typing', ({ userId, username, isTyping })=>{
      setTypingUsers(prev=>({ ...prev, [userId]: isTyping }))
    })

    return ()=> s.disconnect()
  }, [])

  useEffect(()=> endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages])

  function send(){
    if(!text || !socket) return
    socket.emit('message:send', { room, text }, (ack)=>{})
    setText('')
    socket.emit('typing', { room, isTyping: false })
  }

  function handleTyping(e){
    setText(e.target.value)
    if(socket) socket.emit('typing', { room, isTyping: !!e.target.value })
  }

  return (
    <div style={{display:'flex', height:'100vh'}}>
      <aside style={{width:220, borderRight:'1px solid #ddd', padding:10}}>
        <h3>Signed in as {user.username}</h3>
        <h4>Online</h4>
        <ul>{online.map(o => <li key={o}>{o}</li>)}</ul>
      </aside>
      <main style={{flex:1, display:'flex', flexDirection:'column', padding:10}}>
        <div style={{flex:1, overflow:'auto', paddingRight:10}}>
          {messages.map(m => (
            <div key={m._id || m.id} style={{marginBottom:8}}>
              <div style={{fontSize:12, color:'#666'}}>{m.fromName} • {new Date(m.ts).toLocaleTimeString()}</div>
              <div style={{background:'#f1f1f1', padding:8, borderRadius:6}}>{m.text}</div>
            </div>
          ))}
          <div ref={endRef}></div>
        </div>
        <div>
          <div style={{height:20}}>{Object.keys(typingUsers).filter(k=>typingUsers[k]).length ? 'Someone is typing...' : ''}</div>
          <div style={{display:'flex', gap:8}}>
            <input value={text} onChange={handleTyping} style={{flex:1}} placeholder="Type a message..." />
            <button onClick={send}>Send</button>
          </div>
        </div>
      </main>
    </div>
  )
}
