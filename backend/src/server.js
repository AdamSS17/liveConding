import { createApp } from './app.js';

const port = process.env.PORT || 3001;
createApp().listen(port, (err) => {
  if (err) throw err;
  console.log(`API Caisse Sociale : http://localhost:${port}`);
});
