const { Router } = require('express');
const ejs = require('ejs');
const db = require('../db');
const { views } = require('../assets');

const router = Router();

router.get('/', async (req, res) => {
  const allTrades = await db.getAll();
  const monthList = getMonthlyStats(allTrades);
  const selectedMonth = req.query.month || '';
  const trades = selectedMonth
    ? allTrades.filter(t => t.date && new Date(t.date).toISOString().startsWith(selectedMonth))
    : allTrades;
  const stats = getStats(trades);
  const months = getMonthlyStats(trades);
  const html = ejs.render(views['index.ejs'], { trades, stats, months, monthList, selectedMonth });
  res.send(html);
});

router.get('/add', (req, res) => {
  const html = ejs.render(views['form.ejs'], { trade: null });
  res.send(html);
});

router.post('/', async (req, res) => {
  await db.create(sanitize(req.body));
  res.redirect('/');
});

router.get('/edit/:id', async (req, res) => {
  const trade = await db.getById(req.params.id);
  if (!trade) return res.status(404).send('Trade not found');
  const html = ejs.render(views['form.ejs'], { trade });
  res.send(html);
});

router.put('/:id', async (req, res) => {
  await db.update(req.params.id, sanitize(req.body));
  res.redirect('/');
});

router.delete('/:id', async (req, res) => {
  await db.remove(req.params.id);
  res.redirect('/');
});

function sanitize(data) {
  const checks = ['checkDR', 'checkPOI', 'checkSL', 'checkRR'];
  for (const key of checks) {
    if (Array.isArray(data[key])) {
      data[key] = data[key].includes('true');
    } else {
      data[key] = data[key] === 'true';
    }
  }
  if (data.entryDate) {
    data.date = new Date(`${data.entryDate}T${data.entryTime || '00:00'}`);
    delete data.entryDate;
    delete data.entryTime;
  }
  return data;
}

function getMonthlyStats(trades) {
  const byMonth = {};
  for (const t of trades) {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!byMonth[key]) byMonth[key] = [];
    byMonth[key].push(t);
  }
  const labels = { '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr', '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec' };
  return Object.entries(byMonth)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, ts]) => {
      const [, mStr] = key.split('-');
      const wins = ts.filter(t => parseFloat(t.pnl) > 0).length;
      const losses = ts.filter(t => parseFloat(t.pnl) < 0).length;
      const totalPnl = ts.reduce((s, t) => s + parseFloat(t.pnl || 0), 0);
      return {
        key,
        label: `${labels[mStr] || mStr} ${key.split('-')[0]}`,
        total: ts.length,
        wins,
        losses,
        winRate: ts.length ? ((wins / ts.length) * 100).toFixed(1) : 0,
        totalPnl: totalPnl.toFixed(2),
      };
    });
}

function getStats(trades) {
  if (!trades.length) {
    return { totalTrades: 0, wins: 0, losses: 0, winRate: 0, totalPnl: 0, avgPnl: 0 };
  }
  const wins = trades.filter(t => parseFloat(t.pnl) > 0).length;
  const losses = trades.filter(t => parseFloat(t.pnl) < 0).length;
  const totalPnl = trades.reduce((s, t) => s + parseFloat(t.pnl || 0), 0);
  return {
    totalTrades: trades.length,
    wins,
    losses,
    winRate: trades.length ? ((wins / trades.length) * 100).toFixed(1) : 0,
    totalPnl: totalPnl.toFixed(2),
    avgPnl: trades.length ? (totalPnl / trades.length).toFixed(2) : 0,
  };
}

module.exports = router;
