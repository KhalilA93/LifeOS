import mongoose from 'mongoose';
import app from './app.js';
import { jwtSecret, port } from './config/index.js';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is empty. Add your Atlas connection string to backend/.env.');
  process.exit(1);
}
jwtSecret(); // fail at startup, not on the first login

await mongoose.connect(uri);
// The unique indexes must exist before requests arrive.
await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

const server = app.listen(port, (error) => {
  if (error) throw error;
  console.log(`LifeOS API listening on http://localhost:${port}`);
});

// The host sends SIGTERM when it replaces or stops the service.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    // Give requests in progress a moment to finish, but never hang.
    setTimeout(() => process.exit(1), 10_000).unref();
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}
