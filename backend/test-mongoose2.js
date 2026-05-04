import mongoose from 'mongoose';

const test = async () => {
  try {
    const conn = await mongoose.connect(undefined);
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
