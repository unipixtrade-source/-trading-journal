const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
  symbol: { type: String, required: true },
  direction: { type: String, required: true },
  strategy: String,
  grade: String,
  entry: { type: Number, required: true },
  exit: { type: Number, required: true },
  size: { type: Number, required: true },
  pnl: { type: Number, required: true },
  notes: String,
  checkDR: Boolean,
  checkPOI: Boolean,
  checkSL: Boolean,
  checkRR: Boolean,
  date: { type: Date, default: Date.now },
}, { timestamps: true });

const Trade = mongoose.model('Trade', tradeSchema);

async function connect(uri) {
  await mongoose.connect(uri);
}

function addId(t) {
  if (!t) return null;
  return { ...t, id: t._id.toString() };
}

async function getAll() {
  const trades = await Trade.find().sort({ date: -1 }).lean();
  return trades.map(addId);
}

async function getById(id) {
  const t = await Trade.findById(id).lean();
  return addId(t);
}

async function create(data) {
  const t = await Trade.create(data);
  return addId(t.toObject());
}

async function update(id, data) {
  const t = await Trade.findByIdAndUpdate(id, data, { new: true }).lean();
  return addId(t);
}

async function remove(id) {
  const result = await Trade.findByIdAndDelete(id);
  return !!result;
}

module.exports = { connect, getAll, getById, create, update, remove };
