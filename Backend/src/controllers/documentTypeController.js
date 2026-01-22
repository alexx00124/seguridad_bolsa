import { prisma } from '../../config/database.js';

export const getDocumentTypes = async (req, res) => {
  try {
    const { countryCode } = req.query;

    const where = countryCode
      ? { countryCode: countryCode.toUpperCase() }
      : {};

    const documentTypes = await prisma.documentType.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      data: documentTypes,
    });
  } catch (error) {
    console.error('❌ Error obteniendo tipos de documento:', error);
    res.status(500).json({
      success: false,
      message: 'Error obteniendo tipos de documento',
    });
  }
};
