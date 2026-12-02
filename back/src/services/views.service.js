import { prisma } from '../db.js'

export class ViewAlreadyExistsError extends Error {}
export class ViewRemoveError extends Error {}
export class ViewUpdateError extends Error {}

export async function addView(userId, { tmdbId, type, rating, comment }) {
  try {
    return await prisma.view.create({
      data: { userId, tmdbId, type, rating, comment },
    })
  } catch (err) {
    if (err.code === 'P2002') {
      throw new ViewAlreadyExistsError('Vu déjà existant')
    }
    throw err
  }
}


export async function removeView(userId,id) {
  try {
    const {count} =  await prisma.view.deleteMany({
      where: { id, userId },
    })
    return count;
  } catch (err) {
    console.log(err);
    throw new ViewRemoveError('Problème lors de la suppression du vu')
  }
}

export async function listViews(userId) {
  return prisma.view.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  })
}


export async function updateView(userId,id, { rating, comment, watched }) {
  try {
    const {count} = await prisma.view.updateMany({ where : {id,userId}, data : {rating,comment, watched}})
    return count;
  } catch (err) {
    console.log(err);
    throw new ViewUpdateError('Problème lors de la mise à jour du contenu vu')
  }
}
