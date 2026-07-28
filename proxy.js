const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

app.get('/ics', async (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).send('Missing url param');

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return res.status(response.status).send(`Upstream: ${response.status}`);
    }
    const text = await response.text();
    res.set('Content-Type', 'text/calendar');
    res.send(text);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`[JARVIS] ICS proxy running on http://localhost:${PORT}/ics`);
});
