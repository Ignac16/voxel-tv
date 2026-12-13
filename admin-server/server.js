const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const CHANNELS_FILE = path.join(__dirname, '../src/constants/channels.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function loadChannels() {
  try {
    const data = fs.readFileSync(CHANNELS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading channels:', error);
    return [];
  }
}

function saveChannels(channels) {
  try {
    fs.writeFileSync(CHANNELS_FILE, JSON.stringify(channels, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving channels:', error);
    return false;
  }
}

app.get('/api/channels', (req, res) => {
  const channels = loadChannels();
  res.json(channels);
});

app.get('/api/channels/stats', (req, res) => {
  const channels = loadChannels();
  const stats = {
    total: channels.length,
    withStream: channels.filter(c => c.STREAM).length,
    withLogo: channels.filter(c => c.LOGO).length,
    withName: channels.filter(c => c.NOMBRE).length
  };
  res.json(stats);
});

app.get('/api/channels/:id', (req, res) => {
  const channels = loadChannels();
  const channel = channels.find(c => c.Nº == req.params.id);
  if (channel) {
    res.json(channel);
  } else {
    res.status(404).json({ error: 'Channel not found' });
  }
});

app.post('/api/channels', (req, res) => {
  const channels = loadChannels();
  const maxNo = channels.length > 0 ? Math.max(...channels.map(c => c.Nº || 0)) : 0;
  const newChannel = {
    ...req.body,
    Nº: maxNo + 1
  };
  channels.push(newChannel);
  if (saveChannels(channels)) {
    res.status(201).json(newChannel);
  } else {
    res.status(500).json({ error: 'Failed to save channel' });
  }
});

app.put('/api/channels/reorder', (req, res) => {
  const newChannels = req.body;
  if (!Array.isArray(newChannels)) {
    return res.status(400).json({ error: 'Invalid data format' });
  }
  const updatedChannels = newChannels.map((c, index) => ({
    ...c,
    Nº: index + 1
  }));
  if (saveChannels(updatedChannels)) {
    res.json({ message: 'Channels reordered successfully', channels: updatedChannels });
  } else {
    res.status(500).json({ error: 'Failed to save reordered channels' });
  }
});

app.put('/api/channels/:id', (req, res) => {
  const channels = loadChannels();
  const index = channels.findIndex(c => c.Nº == req.params.id);
  if (index !== -1) {
    channels[index] = { ...channels[index], ...req.body };
    if (saveChannels(channels)) {
      res.json(channels[index]);
    } else {
      res.status(500).json({ error: 'Failed to save channel' });
    }
  } else {
    res.status(404).json({ error: 'Channel not found' });
  }
});

app.delete('/api/channels/:id', (req, res) => {
  const channels = loadChannels();
  const index = channels.findIndex(c => c.Nº == req.params.id);
  if (index !== -1) {
    channels.splice(index, 1);
    if (saveChannels(channels)) {
      res.json({ message: 'Channel deleted' });
    } else {
      res.status(500).json({ error: 'Failed to delete channel' });
    }
  } else {
    res.status(404).json({ error: 'Channel not found' });
  }
});

app.listen(PORT, () => {
  console.log(`Admin server running on http://localhost:${PORT}`);
  console.log(`Channels file: ${CHANNELS_FILE}`);
});
