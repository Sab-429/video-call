import { Server } from "socket.io";

const io = new Server(8000, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const emailToSocketIdMap = new Map();
const socketidToemailMap = new Map();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("room:join", ({ email, room }) => {
    socket.join(room);

    emailToSocketIdMap.set(email, socket.id);
    socketidToemailMap.set(socket.id, email);

    io.to(room).emit("user:joined", { email, id:socket.id});
    io.to(socket.id).emit("room:joined",{email,room})
  });

  socket.on('user:call',({to,offer}) => {
    io.to(to).emit('incoming:call',{from: socket.id,offer})
  });
  socket.on('call:accepted',({to,ans}) =>{
    io.to(to).emit("call:accepted",{from:socket.id,ans})
  })
});
