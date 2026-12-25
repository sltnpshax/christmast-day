const clients = new Set();

const keepAliveTimer = setInterval(() => {
  for (const res of clients) {
    try {
      res.write(': ping\n\n');
    } catch (_err) {
      clients.delete(res);
    }
  }
}, 25000);
if (typeof keepAliveTimer.unref === 'function') keepAliveTimer.unref();

function addClient(req, res) {
  clients.add(res);
  req.on('close', () => {
    clients.delete(res);
  });
}

function broadcast(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of clients) {
    try {
      res.write(frame);
    } catch (_err) {
      clients.delete(res);
    }
  }
}

function clientCount() {
  return clients.size;
}

function closeAll() {
  clearInterval(keepAliveTimer);
  for (const res of clients) {
    try {
      res.end();
    } catch (_err) {}
  }
  clients.clear();
}

module.exports = { addClient, broadcast, clientCount, closeAll };
