import { Router } from 'express';
import { syncAllInvoicesToSheet, testSheetConnection } from '../controllers/sheetController.js';

const router = Router();

router.post('/sync-all', syncAllInvoicesToSheet);
router.post('/test', testSheetConnection);

export default router;
