import { createApp } from './app';
import { seedDemoData } from './data/seed';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

seedDemoData();

const app = createApp();

app.listen(PORT, () => {
  console.log(`Notification System API listening on http://localhost:${PORT}`);
});
