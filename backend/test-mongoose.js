import mongoose from 'mongoose';

const test = async () => {
  try {
    const conn = await mongoose.connect('mongodb://127.0.0.1:27017/logsmith');
    console.log('Keys on conn:', Object.keys(conn));
    console.log('Host via conn.connection.host:', conn.connection.host);
    console.log('Host via mongoose.connection.host:', mongoose.connection.host);
    process.exit(0);
  } catch (err) {
    console.error('ERROR:', err);
    process.exit(1);
  }
};

test();
