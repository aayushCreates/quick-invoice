import { Request, Response } from 'express';

export const getHealthStatus = (req: Request, res: Response): void => {
  res.json({
    status: 'ok',
    service: 'quick-invoice-server',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};
