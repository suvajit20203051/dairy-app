import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Default Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      name: 'Admin Owner',
      username: 'admin',
      password: adminPassword,
      role: 'admin',
      phone: '1234567890',
      address: 'Dairy Farm HQ',
    },
  });
  console.log('Admin created:', admin.username);

  // 2. Create Default Customer
  const userPassword = await bcrypt.hash('user123', 10);
  const customer = await prisma.user.upsert({
    where: { username: 'user1' },
    update: {},
    create: {
      name: 'John Customer',
      username: 'user1',
      password: userPassword,
      role: 'customer',
      phone: '0987654321',
      address: '123 Customer Lane',
    },
  });
  console.log('Customer created:', customer.username);

  // 3. Create Default Products
  const products = [
    { name: 'Milk', price: 50.0 },
    { name: 'Curd', price: 80.0 },
    { name: 'Paneer', price: 300.0 },
  ];

  for (const p of products) {
    await prisma.product.create({
      data: p,
    });
  }
  console.log('Products created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
