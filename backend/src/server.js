import app from './app.js';
import prisma from './core/config/database.js';

const PORT = process.env.PORT || 3000;

/**
 * Initialize and start the Express server.
 */
const startServer = async () => {
  try {
    // Verify database connectivity
    console.log('Connecting to the database...');
    await prisma.$connect();
    console.log('Database connection established successfully.');

    // Start Express listening
    const server = app.listen(PORT, () => {
      console.log(`Server is running and listening on port ${PORT}`);
    });

    // Graceful shutdown handler
    const gracefulShutdown = (signal) => {
      console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
      server.close(async () => {
        console.log('Express server closed.');
        await prisma.$disconnect();
        console.log('Database connection closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
