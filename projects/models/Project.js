const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  naziv: String,
  opis: String,
  cijena: Number,
  poslovi: String,
  datumPocetka: Date,
  datumZavrsetka: Date,

  voditelj: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  clanovi: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  arhiviran: { type: Boolean, default: false }
});

module.exports = mongoose.model('Project', projectSchema);
