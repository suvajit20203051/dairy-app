'use server'

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getProducts() {
  return await prisma.product.findMany();
}

export async function updateProductPrice(id: number, price: number) {
  await prisma.product.update({
    where: { id },
    data: { price }
  });
  revalidatePath('/admin/settings');
}
