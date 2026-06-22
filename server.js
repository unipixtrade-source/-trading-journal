require('dotenv').config();
const express = require('express');
const methodOverride = require('method-override');
const path = require('path');
const db = require('./db');
const tradesRouter = require('./routes/trades');
const { css } = require('./assets');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

app.get('/style.css', (req, res) => {
  res.type('css').send(css);
});

app.use('/', tradesRouter);

const MONGO_URI = process.env.MONGODB_URI;

if (!MONGO_URI) {
  console.error('MONGODB_URI environment variable is required');
  process.exit(1);
}

db.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Trading Journal running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
