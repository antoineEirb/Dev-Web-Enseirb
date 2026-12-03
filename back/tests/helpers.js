import { prisma } from '../src/db.js'

export async function resetDb() {
  await prisma.log.deleteMany()
  await prisma.favorite.deleteMany()
  await prisma.view.deleteMany()
  await prisma.user.deleteMany()
}