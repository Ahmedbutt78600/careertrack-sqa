import { config } from './config.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(`CareerTrack API running on http://localhost:${config.port}`);
  console.log(`SQLite DB: ${config.dbPath}`);
});
