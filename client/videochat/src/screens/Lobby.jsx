import React from 'react'
import { useCallback } from 'react';
import { useState , useEffect} from 'react'
import { useSocket } from '../context/socketProvider';
import { useNavigate } from 'react-router-dom';
const Lobby = () => {
  const[email ,setEmail] = useState("");
  const[room , setRoom] = useState("");

  const socket = useSocket();
  const navigate = useNavigate();
  const handleSubmitForm = useCallback( (e) =>{
    e.preventDefault();
    socket.emit("room:join",{email,room});
  },[email,room,socket])

  const handleJoinRoom = useCallback((data) => {
    const {email,room} = data
    navigate(`/room/${room}`)
  },[navigate])

  useEffect(() =>{
    socket.on("room:joined",handleJoinRoom);
    return () => {
      socket.off('room:joined',handleJoinRoom)
    }
  },[socket,handleJoinRoom]);
  return (
   <div className="min-h-screen flex items-center justify-center bg-amber-100">
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
      <h1 className='text-2xl fond-bold text-center text-gary mb-6'>
        Join Room
      </h1>
      <form onSubmit={handleSubmitForm}
      className='space-y-5'>
        <div>
          <label htmlFor="email" className='block text-sm font-medium text-gray-600 mb-1'>
            Email
          </label>
          <input 
          type="email"
          id='email'
          placeholder='Enter Your Email'
          className="w-full rounded-lg border border-gray-300 px-4 py-2 
          focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          />
        </div>
           <div>
          <label htmlFor="room" className='block text-sm font-medium text-gray-600 mb-1'>
            Room No
          </label>
          <input 
          type="text"
          id='room'
          placeholder='Enter room number'
          className="w-full rounded-lg border border-gray-300 px-4 py-2 
          focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          />
        </div>
         <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg 
            font-semibold hover:bg-indigo-700 transition duration-200"
          >
            Join Room
          </button>
      </form>
    </div>
   </div>
  )
}
export default Lobby
