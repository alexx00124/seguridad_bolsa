import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function createScrapedLink(url, source, query) {
  try {
    return await prisma.scrapedLink.create({
      data: {
        url,
        source,
        query,
        fechaScrap: new Date(), // ← Captura la fecha al momento de guardar
      },
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return null;
    }
    throw error;
  }
}

export async function markLinkAsProcessed(url, source, query) {
  return await prisma.scrapedLink.update({
    where: {
      unique_scraped_link: {
        url,
        source,
        query,
      },
    },
    data: {
      processed: true,
      lastTry: new Date(),
    },
  });
}

export async function incrementLinkRetry(url) {
  return await prisma.scrapedLink.update({
    where: { url },
    data: {
      retries: { increment: 1 },
      lastTry: new Date(),
    },
  });
}

export async function getPendingLinks(query, source) {
  return await prisma.scrapedLink.findMany({
    where: {
      query,
      source,
      processed: false,
      retries: { lt: 3 },
      lastTry: {
        lt: new Date(Date.now() - 24 * 60 * 60 * 1000), // menos de 24h
      },
    },
  });
}

export async function cleanOldLinks(fechaLimite) {
  return await prisma.scrapedLink.deleteMany({
    where: {
      fechaScrap: { lt: fechaLimite },
    },
  });
}
