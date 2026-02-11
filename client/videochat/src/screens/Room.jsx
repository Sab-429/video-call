import React, { useEffect, useState, useCallback, useRef } from "react";
import { useSocket } from "../context/socketProvider";
import peer from "../services/peer";

const Room = () => {
  const socket = useSocket();

  const [remoteSocketId, setRemoteSocketId] = useState(null);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  /* ---------- USER JOIN ---------- */
  const handleUserJoin = useCallback(({ id }) => {
    console.log("User joined:", id);
    setRemoteSocketId(id);
  }, []);

  /* ---------- CALL USER (CALLER) ---------- */
  const handleCallUser = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: true,
    });

    // show local video
    localVideoRef.current.srcObject = stream;

    // add tracks to peer
    stream.getTracks().forEach((track) => {
      peer.peer.addTrack(track, stream);
    });

    const offer = await peer.getOffer();
    socket.emit("user:call", { to: remoteSocketId, offer });
  }, [remoteSocketId, socket]);

  /* ---------- RECEIVE CALL (CALLEE) ---------- */
  const handleIncomingCall = useCallback(
    async ({ from, offer }) => {
      setRemoteSocketId(from);

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });

      localVideoRef.current.srcObject = stream;

      stream.getTracks().forEach((track) => {
        peer.peer.addTrack(track, stream);
      });

      const answer = await peer.getAnswer(offer);
      socket.emit("call:accepted", { to: from, ans: answer });
    },
    [socket]
  );

  /* ---------- CALL ACCEPTED (CALLER) ---------- */
  const handleCallAccepted = useCallback(async ({ ans }) => {
    await peer.setRemoteAnswer(ans);
    console.log("Call connected");
  }, []);

  /* ---------- ICE CANDIDATES ---------- */
  useEffect(() => {
    peer.peer.onicecandidate = (event) => {
      if (event.candidate && remoteSocketId) {
        socket.emit("ice:candidate", {
          to: remoteSocketId,
          candidate: event.candidate,
        });
      }
    };
  }, [socket, remoteSocketId]);

  useEffect(() => {
    socket.on("ice:candidate", async ({ candidate }) => {
      await peer.peer.addIceCandidate(candidate);
    });

    return () => socket.off("ice:candidate");
  }, [socket]);

  /* ---------- REMOTE STREAM ---------- */
  useEffect(() => {
    peer.peer.ontrack = (event) => {
      remoteVideoRef.current.srcObject = event.streams[0];
    };
  }, []);

  /* ---------- SOCKET LISTENERS ---------- */
  useEffect(() => {
    socket.on("user:joined", handleUserJoin);
    socket.on("incoming:call", handleIncomingCall);
    socket.on("call:accepted", handleCallAccepted);

    return () => {
      socket.off("user:joined", handleUserJoin);
      socket.off("incoming:call", handleIncomingCall);
      socket.off("call:accepted", handleCallAccepted);
    };
  }, [socket, handleUserJoin, handleIncomingCall, handleCallAccepted]);

  /* ---------- UI ---------- */
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6 space-y-6">
      <h4 className="text-lg font-semibold">
        {remoteSocketId ? (
          <span className="text-green-400">🟢 User Connected</span>
        ) : (
          <span className="text-red-400">🔴 Waiting for user...</span>
        )}
      </h4>

      {remoteSocketId && (
        <button
          onClick={handleCallUser}
          className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition font-medium shadow-md"
        >
          📞 Start Call
        </button>
      )}

      <div className="flex gap-6 flex-col md:flex-row">
        {/* Local Video */}
        <div className="bg-gray-800 rounded-xl p-4 shadow-lg w-80">
          <h2 className="text-center mb-2 font-semibold">My Stream</h2>
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-48 object-cover bg-black rounded-lg"
          />
        </div>

        {/* Remote Video */}
        <div className="bg-gray-800 rounded-xl p-4 shadow-lg w-80">
          <h2 className="text-center mb-2 font-semibold">Remote Stream</h2>
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-48 object-cover bg-black rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};

export default Room;
