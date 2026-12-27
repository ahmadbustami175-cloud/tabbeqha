import { neon } from '@neondatabase/serverless';
import { makeWorker } from './worker.js';
export default makeWorker(url => { const sql = neon(url); return (text, params) => sql.query(text, params); });
