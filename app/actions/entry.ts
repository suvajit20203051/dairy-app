'use server'

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getDailyEntries(date?: Date) {
  return await prisma.dailyEntry.findMany({
    where: date ? { date: { equals: date } } : undefined,
    include: { user: { select: { name: true, username: true } } },
    orderBy: { date: 'desc' }
  });
}

export async function addDailyEntry(data: any) {
  await prisma.dailyEntry.create({
    data: {
      userId: parseInt(data.userId),
      date: new Date(data.date),
      milkQty: parseFloat(data.milkQty) || 0,
      curdQty: parseFloat(data.curdQty) || 0,
      paneerQty: parseFloat(data.paneerQty) || 0,
    }
  });
  revalidatePath('/admin/entries');
  revalidatePath('/admin');
}

export async function updateDailyEntry(id: number, data: any) {
  await prisma.dailyEntry.update({
    where: { id },
    data: {
      date: new Date(data.date),
      milkQty: parseFloat(data.milkQty) || 0,
      curdQty: parseFloat(data.curdQty) || 0,
      paneerQty: parseFloat(data.paneerQty) || 0,
    }
  });
  revalidatePath('/admin/entries');
}

export async function deleteDailyEntry(id: number) {
  await prisma.dailyEntry.delete({ where: { id } });
  revalidatePath('/admin/entries');
}
