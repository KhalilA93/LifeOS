import cookieParser from 'cookie-parser';
import express from 'express';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errors.js';
import achievements from './routes/achievements.js';
import auth from './routes/auth.js';
import dashboard from './routes/dashboard.js';
import me from './routes/me.js';
import quests from './routes/quests.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.use('/api/auth', auth);
app.use('/api/me', requireAuth, me);
app.use('/api/quests', requireAuth, quests);
app.use('/api/dashboard', requireAuth, dashboard);
app.use('/api/achievements', requireAuth, achievements);

app.use(notFound);
app.use(errorHandler);

export default app;
