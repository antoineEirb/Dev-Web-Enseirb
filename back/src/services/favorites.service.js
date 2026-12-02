import { prisma } from '../db.js'

export class FavoriteAlreadyExistsError extends Error {}
export class FavoriteRemoveError extends Error {}

export async function addFavorite(userId, { tmdbId, type, rating, comment }) {
  try {
    return await prisma.favorite.create({
      data: { userId, tmdbId, type, rating, comment },
    })
  } catch (err) {
    if (err.code === 'P2002') {
      throw new FavoriteAlreadyExistsError('Favori déjà existant')
    }
    throw err
  }
}


export async function removeFavorite(userId,id) {
  try {
    const {count} =  await prisma.favorite.deleteMany({
      where: { id, userId },
    })
    return count;
  } catch (err) {
    console.log(err);
    throw new FavoriteRemoveError('Problème lors de la suppression du favori')

  }
 
}

export async function listFavorites(userId) {
  return prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  })
}
