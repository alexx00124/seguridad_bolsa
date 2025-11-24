import { createRequire } from 'module';
const require = createRequire(import.meta.url); // Crea una instancia de require específica para este archivo, apuntando a la URL actual (import.meta.url), lo que permite usar require() para cargar módulos CommonJS como pdf-parse
const { PDFParse } = require('pdf-parse');  //  Carga la biblioteca pdf-parse para extraer texto de archivos PDF

/**
 * Servicio de IA para procesar curriculums en PDF
 * Utiliza GPT-5 Nano para extraer información estructurada
 */
class CurriculumProcessorService {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        this.apiUrl = 'https://api.openai.com/v1/chat/completions';
    }

    /**
     * Extrae texto del PDF
     * @param {Buffer} pdfBuffer - Buffer del archivo PDF
     * @returns {Promise<string>} - Texto extraído del PDF
     */
    async extractTextFromPDF(pdfBuffer) { //Metodo asincrono para extraer texto de un buffer PDF
        try {
            const parser = new PDFParse({ data: pdfBuffer });   // Crea una nueva instancia de PDFParse con el buffer del PDF
            const result = await parser.getText();  // Espera a que se extraiga el texto del PDF
            await parser.destroy();    // Libera los recursos del parser después de usarlo
            return result.text;     // Retorna el texto extraído del PDF
        } catch (error) {
            console.error('Error extrayendo texto del PDF:', error);
            throw new Error('No se pudo extraer el texto del PDF');
        }
    }

    /**
     * Procesa el texto del curriculum con IA
     * @param {string} text - Texto extraído del PDF
     * @returns {Promise<Object>} - Datos estructurados del curriculum
     */
    async processWithAI(text) {
        try {
            const prompt = this.createPrompt(text); // Crea un prompt estructurado con el texto del currículum para enviarlo a la IA
            
            const response = await fetch(this.apiUrl, {     // Hace una solicitud HTTP POST a la API de OpenAI con el prompt y las cabeceras correspondientes
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-5-nano',
                    messages: [
                        {
                            role: 'system',
                            content: 'Eres un experto en análisis de curriculums. Tu tarea es extraer información específica de un curriculum y estructurarla en formato JSON. Debes ser preciso y extraer solo la información que esté claramente presente en el texto.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ]
                })
            });

            if (!response.ok) {
                throw new Error(`Error de API: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();   // Convierte la respuesta de la API a formato JSON
            const aiResponse = result.choices[0].message.content;   // Extrae el contenido de la respuesta de la IA
            
            // Parsear la respuesta JSON de la IA
            return this.parseAIResponse(aiResponse);
            
        } catch (error) {
            console.error('Error procesando con IA:', error);
            throw new Error('Error al procesar el curriculum con IA');
        }
    }

    /**
     * Crea el prompt para la IA
     * @param {string} text - Texto del curriculum
     * @returns {string} - Prompt estructurado
     */
    createPrompt(text) {    // Define un método para crear un prompt estructurado para la IA
        return `  
            Analiza el siguiente curriculum y extrae la información en formato JSON estricto. 
            Si algún campo no está presente o no es claro, usa null.

            TEXTO DEL CURRICULUM:
            ${text}

            Extrae la información en este formato JSON exacto:
            {
                "primerNombre": "string o null",
                "segundoNombre": "string o null", 
                "primerApellido": "string o null",
                "segundoApellido": "string o null",
                "tipoDocumento": "CC|TI|CE|PP|PEP o null",
                "numeroDocumento": "string o null",
                "correoElectronico": "string o null",
                "fullName": "string o null",
                "phone": "string (formato 10 dígitos) o null",
                "portfolio": "string (URL completa) o null",
                "professionalProfile": "string (resumen profesional) o null",
                "technicalSkills": "string (habilidades técnicas separadas por comas) o null",
                "softSkills": "string (habilidades blandas separadas por comas) o null",
                "experiences": "string (experiencias laborales detalladas) o null",
                "educations": "string (educación y certificaciones) o null",
                "projects": "string (proyectos realizados) o null"
            }

            INSTRUCCIONES ESPECÍFICAS:
            - Para tipoDocumento, identifica si menciona Cédula de Ciudadanía (CC), Tarjeta de Identidad (TI), Cédula de Extranjería (CE), Pasaporte (PP), o Permiso Especial de Permanencia (PEP)
            - Para phone, extrae solo números de teléfono colombianos (10 dígitos que empiecen con 3)
            - Para portfolio, incluye URLs completas de portafolios, GitHub, LinkedIn profesional, etc.
            - Para experiences, incluye empresa, cargo, fechas y responsabilidades
            - Para educations, incluye títulos, instituciones, fechas y certificaciones
            - Para projects, incluye nombre del proyecto, tecnologías y descripción
            - Mantén el texto en español
            - Responde SOLO con el JSON, sin texto adicional
            `;
        }   // Retorna una cadena de texto que sirve como prompt para la IA, con instrucciones específicas sobre qué información debe extraer del currículum

    /**
     * Parsea la respuesta de la IA
     * @param {string} aiResponse - Respuesta de la IA
     * @returns {Object} - Objeto parseado
     */
    parseAIResponse(aiResponse) {   // Define un método para parsear la respuesta de la IA
        try {
            // Limpiar la respuesta para extraer solo el JSON
            const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('No se encontró JSON válido en la respuesta de la IA');
            }

            const jsonString = jsonMatch[0];    // Extrae el string del JSON encontrado
            const parsedData = JSON.parse(jsonString);  // Parsea la cadena JSON en un objeto JavaScript

            // Validar y limpiar los datos
            return this.validateAndCleanData(parsedData);   // Valida y limpia los datos parseados y los retorna
            
        } catch (error) {
            console.error('Error parseando respuesta de IA:', error);
            throw new Error('Error al parsear la respuesta de la IA');
        }
    }

    /**
     * Valida y limpia los datos extraídos
     * @param {Object} data - Datos extraídos
     * @returns {Object} - Datos validados y limpiados
     */
    validateAndCleanData(data) {
        const cleanData = {};

        // Campos de texto simples
        const textFields = [
            'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido',
            'numeroDocumento', 'correoElectronico', 'fullName', 'phone', 'portfolio'
        ];

        textFields.forEach(field => {
            cleanData[field] = data[field] && typeof data[field] === 'string' 
                ? data[field].trim() || null 
                : null;
        });

        // Validar tipoDocumento
        const validDocTypes = ['CC', 'TI', 'CE', 'PP', 'PEP'];
        cleanData.tipoDocumento = validDocTypes.includes(data.tipoDocumento) 
            ? data.tipoDocumento 
            : null;

        // Campos de texto largo
        const longTextFields = [
            'professionalProfile', 'technicalSkills', 'softSkills', 
            'experiences', 'educations', 'projects'
        ];

        longTextFields.forEach(field => {
            cleanData[field] = data[field] && typeof data[field] === 'string' 
                ? data[field].trim() || null 
                : null;
        }); // Itera sobre cada campo de texto largo y aplica la misma limpieza que los campos de texto simple.

        return cleanData;
    }

    /**
     * Procesa un PDF completo
     * @param {Buffer} pdfBuffer - Buffer del PDF
     * @returns {Promise<Object>} - Datos estructurados del curriculum
     */
    async processPDF(pdfBuffer) {
        try {
            // Extraer texto del PDF
            const text = await this.extractTextFromPDF(pdfBuffer);
            
            if (!text || text.trim().length === 0) {
                throw new Error('El PDF no contiene texto legible');
            }

            // Procesar con IA
            const structuredData = await this.processWithAI(text);
            
            return {
                success: true,
                extractedData: structuredData,
                originalTextLength: text.length
            };
            
        } catch (error) {
            console.error('Error procesando PDF:', error);
            throw error;
        }
    }
}

export default new CurriculumProcessorService();