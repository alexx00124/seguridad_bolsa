import PDFDocument from "pdfkit";

const TITLE_SIZE = 20;
const HEADING_SIZE = 14;
const BODY_SIZE = 11;
const SECTION_GAP = 0.6;

const safeText = (value) => {
	if (value === null || value === undefined) {
		return "";
	}
	const text = String(value).trim();
	return text;
};

const toLines = (value) => {
	const text = safeText(value);
	if (!text) {
		return [];
	}
	return text
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);
};

const addSection = (doc, title, content) => {
	const lines = Array.isArray(content) ? content : toLines(content);
	if (!lines.length) {
		return;
	}
	doc.moveDown(SECTION_GAP);
	doc.font("Helvetica-Bold").fontSize(HEADING_SIZE).text(title);
	doc.moveDown(0.3);
	doc.font("Helvetica").fontSize(BODY_SIZE);
	for (const line of lines) {
		doc.text(`- ${line}`);
	}
};

const addParagraphSection = (doc, title, content) => {
	const text = safeText(content);
	if (!text) {
		return;
	}
	doc.moveDown(SECTION_GAP);
	doc.font("Helvetica-Bold").fontSize(HEADING_SIZE).text(title);
	doc.moveDown(0.3);
	doc.font("Helvetica").fontSize(BODY_SIZE).text(text, { align: "left" });
};

const addContactLine = (lines, label, value) => {
	const text = safeText(value);
	if (!text) {
		return;
	}
	lines.push(`${label}: ${text}`);
};

export class PdfKitRenderer {
	async renderCv(cv, options = {}) {
		const { includeSensitive = false } = options;
		const doc = new PDFDocument({ margin: 50, size: "A4" });
		const chunks = [];

		const done = new Promise((resolve, reject) => {
			doc.on("data", (chunk) => chunks.push(chunk));
			doc.on("end", resolve);
			doc.on("error", reject);
		});

		doc.font("Helvetica-Bold")
			.fontSize(TITLE_SIZE)
			.text("Hoja de Vida", { align: "center" });
		doc.moveDown();

		const fullName = safeText(cv.fullName);
		if (fullName) {
			doc.font("Helvetica-Bold").fontSize(HEADING_SIZE + 2).text(fullName);
		}
		const tituloProfesional = safeText(cv.tituloProfesional);
		if (tituloProfesional) {
			doc.font("Helvetica").fontSize(BODY_SIZE + 1).text(tituloProfesional);
		}

		const contactLines = [];
		addContactLine(contactLines, "Correo", cv.emailContacto);
		addContactLine(contactLines, "Telefono", cv.telefono);
		addContactLine(contactLines, "Pais", cv.pais);
		addContactLine(contactLines, "Ciudad", cv.ciudad);
		addContactLine(contactLines, "Portafolio", cv.portafolio);
		if (includeSensitive && cv.datosSensibles) {
			addContactLine(contactLines, "Tipo documento", cv.datosSensibles.tipoDocumento);
			addContactLine(contactLines, "Numero documento", cv.datosSensibles.numeroDocumento);
		}
		addSection(doc, "Contacto", contactLines);

		addParagraphSection(doc, "Resumen profesional", cv.resumenProfesional);
		addSection(doc, "Habilidades tecnicas", cv.habilidades);
		addSection(doc, "Habilidades blandas", cv.habilidadesBlandas);
		addSection(doc, "Experiencia", cv.experiencia);
		addSection(doc, "Educacion", cv.educacion);
		addSection(doc, "Certificaciones", cv.certificaciones);
		addSection(doc, "Proyectos", cv.proyectos);

		doc.end();
		await done;
		const buffer = Buffer.concat(chunks);
		return { buffer, mime: "application/pdf", size: buffer.length };
	}
}
