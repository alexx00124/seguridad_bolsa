import { prisma } from '../../config/database.js';

export const getCities = async (req, res) => {
  try {
    const { countryId, countryCode } = req.query;

    let where = {};

    if (countryId) {
      where.countryId = Number(countryId);
    }

    if (countryCode) {
      where.country = {
        iso2: countryCode.toUpperCase(),
      };
    }

    const cities = await prisma.city.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      data: cities,
    });
  } catch (error) {
    console.error('❌ Error obteniendo ciudades:', error);
    res.status(500).json({
      success: false,
      message: 'Error obteniendo ciudades',
    });
  }
};
