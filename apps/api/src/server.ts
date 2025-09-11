import app from './index';
import * as dotenv from 'dotenv';

dotenv.config();

const port = process.env.PORT || 8000;

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
});