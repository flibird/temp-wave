const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const USERNAME = 'admin';
const PASSWORD = 'temp2024';

function authMiddleware(req, res, next) {
  const token = req.headers.authorization;
  if (!token || token !== 'Bearer valid-token') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === USERNAME && password === PASSWORD) {
    res.json({ token: 'valid-token', username });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

const dataFile = path.join(__dirname, 'data.json');
const historyDir = path.join(__dirname, 'history');

if (!fs.existsSync(historyDir)) {
  fs.mkdirSync(historyDir);
}

function loadData() {
  try {
    if (fs.existsSync(dataFile)) {
      return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    }
  } catch (e) {}
  return null;
}

function saveData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function getHistoryList() {
  try {
    const files = fs.readdirSync(historyDir).filter(f => f.endsWith('.json'));
    const list = [];
    for (const f of files) {
      const data = JSON.parse(fs.readFileSync(path.join(historyDir, f), 'utf8'));
      list.push({ id: f.replace('.json', ''), timestamp: data.timestamp, count: data.temps.length });
    }
    list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return list;
  } catch (e) {
    return [];
  }
}

app.get('/api/wave', authMiddleware, (req, res) => {
  const { time } = req.query;
  if (time) {
    const files = fs.readdirSync(historyDir).filter(f => f.endsWith('.json'));
    let bestMatch = null;
    let bestDiff = Infinity;
    const targetTime = new Date(time).getTime();
    
    for (const f of files) {
      const data = JSON.parse(fs.readFileSync(path.join(historyDir, f), 'utf8'));
      const dataTime = new Date(data.timestamp).getTime();
      const diff = Math.abs(dataTime - targetTime);
      if (diff < bestDiff && diff < 3600000) {
        bestDiff = diff;
        bestMatch = data;
      }
    }
    
    if (bestMatch) {
      res.json(bestMatch);
    } else {
      res.json({ temps: [], timestamp: null });
    }
  } else {
    const data = loadData();
    res.json(data || { temps: [], timestamp: null });
  }
});

app.get('/api/history', authMiddleware, (req, res) => {
  const { start, end, limit } = req.query;
  let list = getHistoryList();
  
  if (start && end) {
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    list = list.filter(item => {
      const itemTime = new Date(item.timestamp).getTime();
      return itemTime >= startTime && itemTime <= endTime;
    });
  }
  
  const maxLimit = parseInt(limit) || 10;
  list = list.slice(0, maxLimit);
  
  const dataList = [];
  for (const item of list) {
    const filePath = path.join(historyDir, item.id + '.json');
    if (fs.existsSync(filePath)) {
      dataList.push(JSON.parse(fs.readFileSync(filePath, 'utf8')));
    }
  }
  
  res.json(dataList);
});

app.get('/api/history/:id', authMiddleware, (req, res) => {
  const filePath = path.join(historyDir, req.params.id + '.json');
  if (fs.existsSync(filePath)) {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    res.json(data);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.post('/api/upload-wave', authMiddleware, (req, res) => {
  const { temps } = req.body;
  if (!Array.isArray(temps) || temps.length === 0) {
    return res.status(400).json({ error: 'Invalid data format' });
  }

  const id = Date.now().toString();
  const data = { id, temps, timestamp: new Date().toISOString() };
  saveData(data);
  
  fs.writeFileSync(path.join(historyDir, id + '.json'), JSON.stringify(data));

  io.emit('new-wave', data);

  res.json({ success: true, count: temps.length, id });
});

io.on('connection', (socket) => {
  const data = loadData();
  if (data && data.temps) {
    socket.emit('init', data);
  }
});

const PORT = 3002;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Wave server running at http://0.0.0.0:${PORT}`);
});