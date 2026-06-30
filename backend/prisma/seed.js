import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env explicitly from the backend directory
const envPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: envPath });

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
console.log('Connecting with options (redacted password):', {
  ...connectionOptions,
  password: connectionOptions.password ? '****' : undefined
});

// In Prisma 7, we pass the connection options directly to the PrismaMariaDb adapter, not a pool instance!
const adapter = new PrismaMariaDb(connectionOptions);
const prisma = new PrismaClient({ adapter });

async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

async function main() {
  console.log('Clearing existing data...');
  // Delete in correct order to avoid foreign key constraint issues
  await prisma.refreshToken.deleteMany({});
  await prisma.article.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding users...');
  
  const hashedPassword = await hashPassword('password123');

  // Seed Users (including Admin, Journalist, and regular Users)
  const usersData = [
    { name: 'Admin Multibase', email: 'admin@gmail.com', password: hashedPassword, role: 'admin', status: 'active' },
    { name: 'Jurnalis Antara', email: 'jurnalis@gmail.com', password: hashedPassword, role: 'journalist', status: 'active' },
    { name: 'Budi Santoso', email: 'budi@gmail.com', password: hashedPassword, role: 'user', status: 'active' },
    { name: 'Siti Rahma', email: 'siti@gmail.com', password: hashedPassword, role: 'user', status: 'active' },
    { name: 'Andi Wijaya', email: 'andi@gmail.com', password: hashedPassword, role: 'user', status: 'active' },
    { name: 'Dewi Lestari', email: 'dewi@gmail.com', password: hashedPassword, role: 'user', status: 'active' },
  ];

  const createdUsers = [];
  for (const userData of usersData) {
    const user = await prisma.user.create({ data: userData });
    createdUsers.push(user);
    console.log(`- Created user: ${user.name} (${user.role})`);
  }

  const adminUser = createdUsers.find(u => u.role === 'admin');
  const journalistUser = createdUsers.find(u => u.role === 'journalist');
  const budgetUser = createdUsers.find(u => u.email === 'budi@gmail.com');
  const sitiUser = createdUsers.find(u => u.email === 'siti@gmail.com');

  console.log('Seeding articles...');

  // Seed 10 Articles
  const articlesData = [
    {
      title: 'Mengenal Vue 3 Composition API',
      content: 'Composition API adalah kumpulan API yang memungkinkan kita membuat komponen Vue menggunakan fungsi yang diimpor daripada mendeklarasikan opsi. Ini adalah cara yang direkomendasikan untuk menulis aplikasi Vue 3 berskala besar.',
      createdBy: journalistUser.id,
    },
    {
      title: 'Panduan Dasar Tailwind CSS v4',
      content: 'Tailwind CSS v4 hadir dengan engine compiler berkecepatan tinggi yang ditulis ulang. Konfigurasinya sekarang sepenuhnya dilakukan via CSS (@import "tailwindcss") tanpa memerlukan berkas config tailwind.config.js yang rumit.',
      createdBy: journalistUser.id,
    },
    {
      title: 'Cara Kerja JWT (JSON Web Token)',
      content: 'JWT adalah standar terbuka (RFC 7519) yang mendefinisikan cara ringkas dan mandiri untuk mengirimkan informasi secara aman antar pihak sebagai objek JSON. Informasi ini dapat diverifikasi karena ditandatangani secara digital.',
      createdBy: adminUser.id,
    },
    {
      title: 'Mengenal Prisma ORM dan Fitur Unggulannya',
      content: 'Prisma adalah ORM generasi baru untuk Node.js and TypeScript. Prisma membantu developer membangun aplikasi dengan query database yang aman, auto-completion intuitif, dan manajemen migrasi database yang sangat andal.',
      createdBy: adminUser.id,
    },
    {
      title: 'Tips Desain UI/UX Premium untuk Aplikasi Web',
      content: 'Gunakan skema warna HSL yang harmonis, terapkan efek kaca (glassmorphism), tambahkan micro-interaction pada tombol, dan gunakan font modern seperti Inter atau Outfit untuk menaikkan nilai visual aplikasi Anda.',
      createdBy: budgetUser.id,
    },
    {
      title: 'Memahami Konsep Asynchronous JavaScript',
      content: 'JavaScript bersifat single-threaded, namun kita dapat menjalankan tugas asynchronous seperti HTTP requests atau timers menggunakan Callbacks, Promises, dan sintaks modern Async/Await agar UI tidak membeku.',
      createdBy: sitiUser.id,
    },
    {
      title: 'Optimalisasi Database MySQL dengan Indexing',
      content: 'Indexing adalah cara untuk mengoptimalkan kinerja kueri pada database. Dengan menambahkan index pada kolom yang sering dicari atau difilter, database tidak perlu memindai seluruh baris tabel secara berurutan.',
      createdBy: adminUser.id,
    },
    {
      title: 'Manfaat Menggunakan Express.js untuk REST API',
      content: 'Express adalah framework web Node.js yang minimalis dan fleksibel. Framework ini menyediakan serangkaian fitur kuat untuk aplikasi web and seluler, mempermudah pembuatan routing, middleware, dan penanganan HTTP request.',
      createdBy: budgetUser.id,
    },
    {
      title: 'State Management Modern dengan Pinia di Vue 3',
      content: 'Pinia adalah store library untuk Vue yang memungkinkan Anda berbagi state di seluruh komponen/halaman. Pinia dirancang dengan tipe data TypeScript yang kuat, sangat ringan, dan memiliki API yang jauh lebih bersih dibanding Vuex.',
      createdBy: sitiUser.id,
    },
    {
      title: 'Strategi Pengamanan REST API yang Wajib Diketahui',
      content: 'Selalu gunakan HTTPS, terapkan rate limiting untuk mencegah serangan brute force, simpan token JWT dengan aman (seperti HTTP-Only cookies), lakukan sanitasi input, dan batasi CORS origin untuk domain tepercaya saja.',
      createdBy: adminUser.id,
    },
  ];

  for (const articleData of articlesData) {
    const article = await prisma.article.create({ data: articleData });
    console.log(`- Created article: "${article.title}"`);
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
