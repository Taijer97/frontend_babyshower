const toWs = (url: string) => url.replace(/^http/, 'ws');

export type WsHandler = (msg: string) => void;

export const connectWs = (clientId: string, onMessage: WsHandler) => {
  const ws = new WebSocket(`${toWs(window.location.origin)}/ws?client_id=${encodeURIComponent(clientId)}`);
  ws.onmessage = (evt) => onMessage(typeof evt.data === 'string' ? evt.data : '');
  return ws;
};

