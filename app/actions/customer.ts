'use server'

import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';

export async function getCustomers() {
  return await prisma.user.findMany({
    where: { role: 'customer' },
    select: { id: true, name: true, phone: true, address: true, username: true, createdAt: true },
    orderBy: { createdAt: 'desc' }
  });
}

export async function addCustomer(data: any) {
  const { name, phone, address, username, password } = data;
  
  const existingUser = await prisma.user.findUnique({ where: { username } });
  if (existingUser) throw new Error("Username already taken");

  const hashedPassword = await bcrypt.hash(password, 10);
  
  await prisma.user.create({
    data: {
      name, phone, address, username, password: hashedPassword, role: 'customer'
    }
  });

  revalidatePath('/admin/customers');
}

export async function updateCustomer(id: number, data: any) {
  const { name, phone, address, password } = data;
  
  const updateData: any = { name, phone, address };
  if (password) {
    updateData.password = await bcrypt.hash(password, 10);
  }

  await prisma.user.update({
    where: { id },
    data: updateData
  });

  revalidatePath('/admin/customers');
}

export async function deleteCustomer(id: number) {
  await prisma.user.delete({ where: { id } });
  revalidatePath('/admin/customers');
}
