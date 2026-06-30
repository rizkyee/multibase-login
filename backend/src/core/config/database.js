import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env explicitly from the backend directory
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const rawUrl = process.env.DATABASE_URL || 'mysql://root@localhost:3306/auth_project';

/**
 * Parse database connection URL into a structured config object for the mariadb driver.
 */
const parseConnectionOptions = (url) => {
  try {
    const cleanedUrl = url.replace(/^["']|["']$/g, '');
    // Regex matches mysql://user:password@host:port/database or mysql://user@host:port/database
    const regex = /^(?:mysql|mariadb):\/\/([^:/]+)(?::([^@]*))?@([^:/]+)(?::(\d+))?\/([^?#]+)/;
    const match = cleanedUrl.match(regex);
    
    if (!match) {
      console.warn('URL format not recognized. Falling back to default connection settings.');
      return { host: 'localhost', user: 'root', database: 'auth_project', port: 3306 };
    }

    const [, user, password, host, port, database] = match;
    const options = {
      host,
      user,
      database,
      port: port ? parseInt(port) : 3306,
    };
    
    // Only set password if it is not empty
    if (password !== undefined && password !== '') {
      options.password = decodeURIComponent(password);
    }
    
    return options;
  } catch (error) {
    console.error('Error parsing database URL, using defaults:', error);
    return { host: 'localhost', user: 'root', database: 'auth_project', port: 3306 };
  }
};

const connectionOptions = parseConnectionOptions(rawUrl);

// In Prisma 7, we pass the connection options directly to the PrismaMariaDb adapter, not a pool instance!
const adapter = new PrismaMariaDb(connectionOptions);

const prisma = new PrismaClient({
  adapter,
  log: ['query', 'info', 'warn', 'error'],
});

export default prisma;
