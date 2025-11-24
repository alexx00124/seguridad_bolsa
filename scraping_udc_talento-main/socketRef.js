// socketRef.js
let activeSocket = null;

export function setActiveSocket(ws) {
  activeSocket = ws;
}

export function getActiveSocket() {
  return activeSocket;
}
