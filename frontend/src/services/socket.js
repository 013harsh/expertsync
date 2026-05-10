import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  }
  return socket;
};

export const connectSocket = () => {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
};

export const disconnectSocket = () => {
  if (socket?.connected) socket.disconnect();
};

export const watchExpert = (expertId, onSlotBooked, onSlotReleased) => {
  const s = connectSocket();
  s.emit('watch_expert', expertId);

  s.on('slot_booked', (data) => {
    if (data.expertId === expertId && onSlotBooked) onSlotBooked(data);
  });

  s.on('slot_released', (data) => {
    if (data.expertId === expertId && onSlotReleased) onSlotReleased(data);
  });

  return () => {
    s.emit('unwatch_expert', expertId);
    s.off('slot_booked');
    s.off('slot_released');
  };
};

export default getSocket;
