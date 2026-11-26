import mongoose from 'mongoose';
import type { IncomingMessage, ServerResponse } from 'http';
import { app } from '../src/app';
import { connectDb } from '../src/config/db';

let ready: Promise<void> | null = null;

function init() {
  if (!ready) {
    ready = (async () => {
      await connectDb();
      await mongoose.syncIndexes();
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await init();
    return (app as any)(req, res);
  } catch (err) {
    console.error('Startup error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Server could not start' }));
  }
}