import express from 'express';
import clientRoutes from './routes/client.routes.js';
import vehicleRoutes from './routes/vehicle.routes.js';
import osRoutes from './routes/os.routes.js';
import serviceRoutes from './routes/service.routes.js';
import osService from './routes/osService.routes.js';
import partsRoutes from './routes/parts.routes.js';
import osPartRoutes from './routes/osPart.routes.js';
import diagnosisRoutes from './routes/diagnosis.routes.js';

const app = express();


app.use(express.json());


app.use('/api/clients', clientRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/os', osRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/os-service',osService);
app.use('/api/parts', partsRoutes);
app.use('/api/os-parts', osPartRoutes);
app.use('/api/diagnoses', diagnosisRoutes);

export default app;