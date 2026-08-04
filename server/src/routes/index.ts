import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import invoiceRoutes from './invoiceRoutes.js';
import sheetRoutes from './sheetRoutes.js';

const apiRouter = Router();

apiRouter.use('/health', healthRoutes);
apiRouter.use('/invoices', invoiceRoutes);
apiRouter.use('/sheets', sheetRoutes);

export default apiRouter;
