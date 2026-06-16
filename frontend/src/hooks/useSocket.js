import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

let socket = null;

export function useSocket(events = {}) {
  const eventsRef = useRef(events);
  eventsRef.current = events;

  useEffect(() => {
    if (!socket) {
      socket = io('http://localhost:5000', { transports: ['websocket'] });
    }

    const handlers = Object.entries(eventsRef.current);
    handlers.forEach(([event, handler]) => socket.on(event, handler));

    return () => handlers.forEach(([event, handler]) => socket.off(event, handler));
  }, []);

  return socket;
}
