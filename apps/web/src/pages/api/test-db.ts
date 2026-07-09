import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

console.log('=== API ROUTE LOADED: /api/test-db ===');

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  console.log('[test-db] Request received at:', new Date().toISOString());
  console.log('[test-db] Method:', req.method);
  console.log('[test-db] Prisma client available:', !!prisma);
  
  try {
    console.log('[test-db] Attempting database query...');
    const result = await prisma.$queryRaw`SELECT 1 as connected, NOW() as current_time, current_database() as db_name`;
    console.log('[test-db] Query successful! Result:', JSON.stringify(result, null, 2));
    
    res.status(200).json({
      success: true,
      message: 'Database connection successful',
      timestamp: new Date().toISOString(),
      data: result,
      env: {
        NODE_ENV: process.env.NODE_ENV,
        DATABASE_URL_EXISTS: !!process.env.DATABASE_URL,
        DATABASE_URL_PREFIX: process.env.DATABASE_URL?.substring(0, 30)
      }
    });
  } catch (error) {
    console.error('[test-db] ERROR:', error);
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
      errorDetails: error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : error
    });
  }
}
