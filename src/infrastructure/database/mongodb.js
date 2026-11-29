const mongoose = require('mongoose');

async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

async function isDatabaseAvailable() {
  const connection = mongoose.connection;
  if (connection.readyState !== mongoose.STATES.connected) {
    return false;
  }

  try {
    await connection.db.command({ ping: 1 }, { timeoutMS: 1000 });
    return true;
  } catch {
    return false;
  }
}

module.exports = { connectDatabase, disconnectDatabase, isDatabaseAvailable };
