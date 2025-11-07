import 'reflect-metadata';
import 'dotenv/config';
import App from './app';  
import HealthController from './controllers/health';
import SearchController from './controllers/search';
import { PORT } from './config/env';

const app = new App(PORT, [new HealthController(), new SearchController()]);
app.listen();