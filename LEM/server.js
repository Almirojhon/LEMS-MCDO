const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json()); // for parsing application/json

// Setup database
const db = new sqlite3.Database(':memory:');

// Create menu table and insert some items
db.serialize(() => {
  db.run(`CREATE TABLE menu (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL
  )`);

  const stmt = db.prepare("INSERT INTO menu (name, price) VALUES (?, ?)");
  stmt.run("Big Mac", 150);
  stmt.run("McChicken", 120);
  stmt.run("Fries", 70);
  stmt.finalize();
});

// API endpoint to get menu items
app.get('/api/menu', (req, res) => {
  db.all("SELECT * FROM menu", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// API endpoint to place order (example)
app.post('/api/order', (req, res) => {
  const order = req.body;
  console.log("Received order:", order);
  // Here, you can save order in DB, process payment, etc.
  res.json({ message: 'Order received!', order });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
