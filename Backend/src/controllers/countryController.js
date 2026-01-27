import { prisma } from '../../config/database.js';

export const getCountries = async (req, res) => {
  try {
    const countries = await prisma.country.findMany({
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      data: countries,
    });
  } catch (error) {
    console.error('❌ Error obteniendo países:', error);
    res.status(500).json({
      success: false,
      message: 'Error obteniendo países',
    });
  }
};
