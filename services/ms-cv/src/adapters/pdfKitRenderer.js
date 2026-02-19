import PDFDocument from "pdfkit";

const PAGE_MARGIN = 0;
const OUTER_PADDING = 48;
const LEFT_CONTENT_PADDING = 18;
const RIGHT_CONTENT_PADDING = 48;
const BODY_SIZE = 11;
const TITLE_SIZE = 22;
const SECTION_TITLE_SIZE = 12;
const SIDEBAR_BG = "#2f343a";
const SIDEBAR_TEXT = "#f9fafb";
const SIDEBAR_MUTED = "#e5e7eb";
const LINE_COLOR = "#cbd5e1";
const TEXT_MUTED = "#4b5563";
const SIDEBAR_WIDTH = 190;
const COLUMN_GAP = 24;
const LEFT_TEXT_WIDTH = SIDEBAR_WIDTH - LEFT_CONTENT_PADDING * 2;

const safeText = (value) => {
	if (value === null || value === undefined) {
		return "";
	}
	return String(value).trim();
};

const toUpper = (value) => safeText(value).toUpperCase();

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

const splitBlocks = (value) => {
	const text = safeText(value);
	if (!text) {
		return [];
	}
	return text
		.split(/\n\s*\n/)
		.map((block) => toLines(block))
		.filter((lines) => lines.length > 0);
};

const EXPERIENCE_HEADER_PATTERN = /\b(19|20)\d{2}\b|\b(periodo|empresa|cargo|puesto|rol)\b/i;
const EXPERIENCE_SECTION_LABEL =
	/^(funciones|responsabilidades|logros|actividades)\s*:?\s*$/i;

const splitExperienceBlocks = (value) => {
	const blocks = splitBlocks(value);
	if (blocks.length <= 1) {
		return blocks;
	}
	const merged = [];
	for (const block of blocks) {
		if (!merged.length) {
			merged.push(block);
			continue;
		}
		const blockHasHeader = block.some((line) => EXPERIENCE_HEADER_PATTERN.test(line));
		const previous = merged[merged.length - 1];
		const previousHasHeader = previous.some((line) => EXPERIENCE_HEADER_PATTERN.test(line));
		if (!blockHasHeader && previousHasHeader) {
			previous.push(...block);
		} else {
			merged.push(block);
		}
	}
	return merged;
};

const cleanExperienceLines = (lines) =>
	lines.filter((line) => !EXPERIENCE_SECTION_LABEL.test(line));

const splitList = (value) => {
	const text = safeText(value);
	if (!text) {
		return [];
	}
	return text
		.split(/\r?\n|,/)
		.map((item) => item.trim())
		.filter(Boolean);
};

const normalizeBullets = (items) =>
	items
		.map((item) => item.replace(/^[-*•]+\s*/, "").trim())
		.filter(Boolean);

const toReferenceLine = (value) => {
	if (!value) {
		return null;
	}
	if (typeof value === "string") {
		return safeText(value);
	}
	if (typeof value === "object") {
		const nombre = [value.nombre, value.apellido]
			.map((item) => safeText(item))
			.filter(Boolean)
			.join(" ")
			.trim();
		const telefono = safeText(value.telefono);
		if (nombre && telefono) {
			return `${nombre} · ${telefono}`;
		}
		return nombre || telefono || null;
	}
	return safeText(value);
};

const buildReferenceLines = (value) => {
	if (!value) {
		return [];
	}
	if (Array.isArray(value)) {
		return value.map(toReferenceLine).filter(Boolean);
	}
	if (typeof value === "object") {
		const line = toReferenceLine(value);
		return line ? [line] : [];
	}
	return splitList(value);
};

const getContentWidth = (doc) => doc.page.width - RIGHT_CONTENT_PADDING - SIDEBAR_WIDTH - COLUMN_GAP;

const drawRightSeparator = (doc, rightX, rightWidth, rightY) => {
	doc.save();
	doc.strokeColor(LINE_COLOR).lineWidth(0.5);
	doc.moveTo(rightX, rightY).lineTo(rightX + rightWidth, rightY).stroke();
	doc.restore();
	return rightY + 8;
};

const drawSidebarBackground = (doc) => {
	doc.save();
	doc.rect(0, 0, SIDEBAR_WIDTH, doc.page.height).fill(SIDEBAR_BG);
	doc.restore();
};

const writeLeft = (doc, leftX, leftY, text, options = {}) => {
	doc.x = leftX;
	doc.y = leftY;
	doc.text(text, {
		width: LEFT_TEXT_WIDTH,
		...options,
	});
	return doc.y;
};

const writeRight = (doc, rightX, rightY, rightWidth, text, options = {}) => {
	doc.x = rightX;
	doc.y = rightY;
	doc.text(text, {
		width: rightWidth,
		...options,
	});
	return doc.y;
};

const writeLeftTitle = (doc, leftX, leftY, title) => {
	doc.font("Helvetica-Bold").fontSize(SECTION_TITLE_SIZE).fillColor(SIDEBAR_TEXT);
	const nextY = writeLeft(doc, leftX, leftY, toUpper(title));
	doc.fillColor(SIDEBAR_TEXT);
	return nextY + 6;
};

const writeLeftSeparator = (doc, leftX, leftY) => {
	doc.save();
	doc.strokeColor(SIDEBAR_MUTED).lineWidth(0.5);
	doc.moveTo(leftX, leftY).lineTo(leftX + SIDEBAR_WIDTH, leftY).stroke();
	doc.restore();
	return leftY + 10;
};

const renderLeftBullets = (doc, leftX, leftY, items) => {
	const bullets = normalizeBullets(items);
	if (!bullets.length) {
		doc.font("Helvetica").fontSize(BODY_SIZE).fillColor(SIDEBAR_TEXT);
		return writeLeft(doc, leftX, leftY, "-") + 6;
	}
	doc.font("Helvetica").fontSize(BODY_SIZE).fillColor(SIDEBAR_TEXT);
	let currentY = leftY;
	for (const bullet of bullets) {
		currentY = writeLeft(doc, leftX, currentY, `- ${bullet}`) + 4;
	}
	return currentY;
};

const renderRightTitle = (doc, rightX, rightY, rightWidth, title) => {
	doc.font("Helvetica-Bold").fontSize(SECTION_TITLE_SIZE).fillColor("black");
	const nextY = writeRight(doc, rightX, rightY, rightWidth, toUpper(title));
	return nextY + 6;
};

const renderRightBullets = (doc, rightX, rightY, rightWidth, items) => {
	const bullets = normalizeBullets(items);
	doc.font("Helvetica").fontSize(BODY_SIZE).fillColor("black");
	if (!bullets.length) {
		return writeRight(doc, rightX, rightY, rightWidth, "-") + 6;
	}
	let currentY = rightY;
	for (const bullet of bullets) {
		currentY = writeRight(doc, rightX, currentY, rightWidth, `- ${bullet}`) + 4;
	}
	return currentY;
};

const renderWorkExperience = (doc, rightX, rightY, rightWidth, experienceText) => {
	let currentY = renderRightTitle(doc, rightX, rightY, rightWidth, "Historial Laboral");
	currentY = drawRightSeparator(doc, rightX, rightWidth, currentY);
	const blocks = splitExperienceBlocks(experienceText);
	if (!blocks.length) {
		currentY = renderRightBullets(doc, rightX, currentY, rightWidth, []);
		return currentY + 8;
	}
	for (const blockLines of blocks) {
		const lines = cleanExperienceLines(blockLines);
		const dateLine = lines.find((line) => line.length <= 40 && /\d{4}|presente|actual/i.test(line));
		const remaining = lines.filter((line) => line !== dateLine);
		const role = remaining[0] || "Experiencia";
		const company = remaining[1] || null;
		const bullets = remaining.slice(2);

		doc.font("Helvetica-Bold").fontSize(BODY_SIZE).fillColor("black");
		currentY = writeRight(doc, rightX, currentY, rightWidth, role) + 2;

		if (dateLine) {
			doc.font("Helvetica").fontSize(BODY_SIZE).fillColor(TEXT_MUTED);
			const dateY = currentY - doc.currentLineHeight(true) - 2;
			doc.text(dateLine, rightX, dateY, { width: rightWidth, align: "right" });
			doc.fillColor("black");
		}

		if (company) {
			doc.font("Helvetica").fontSize(BODY_SIZE).fillColor(TEXT_MUTED);
			currentY = writeRight(doc, rightX, currentY, rightWidth, company) + 4;
			doc.fillColor("black");
		}

		const mainBullets = bullets.slice(0, 4);
		const achievements = bullets.slice(4, 6);
		currentY = renderRightBullets(doc, rightX, currentY, rightWidth, mainBullets) + 4;
		if (achievements.length) {
			doc.font("Helvetica-Bold").fontSize(BODY_SIZE).fillColor("black");
			currentY = writeRight(doc, rightX, currentY, rightWidth, "Logro Clave") + 2;
			currentY = renderRightBullets(doc, rightX, currentY, rightWidth, achievements) + 4;
		}
		currentY += 6;
	}
	return currentY;
};

export class PdfKitRenderer {
	async renderCv(cv, options = {}) {
		const { profileImageBuffer = null } = options;
		const doc = new PDFDocument({
			margin: PAGE_MARGIN,
			size: "A4",
			bufferPages: true,
		});
		const chunks = [];

		const done = new Promise((resolve, reject) => {
			doc.on("data", (chunk) => chunks.push(chunk));
			doc.on("end", resolve);
			doc.on("error", reject);
		});

		const leftX = 0;
		const leftContentX = LEFT_CONTENT_PADDING;
		const rightX = SIDEBAR_WIDTH + COLUMN_GAP;
		const rightWidth = doc.page.width - rightX - RIGHT_CONTENT_PADDING;
		const pageTop = OUTER_PADDING;
		const pageBottom = doc.page.height - OUTER_PADDING;
		let leftY = pageTop + 16;
		let rightY = pageTop;
		let pageIndex = 1;

		const startPage = (withPhoto) => {
			drawSidebarBackground(doc);
			leftY = pageTop + 16;
			rightY = pageTop;
			if (withPhoto && profileImageBuffer) {
				const imageSize = 120;
				const imageX = leftX + (SIDEBAR_WIDTH - imageSize) / 2;
				const imageY = leftY;
				try {
					doc.image(profileImageBuffer, imageX, imageY, {
						cover: [imageSize, imageSize],
						align: "center",
						valign: "center",
					});
				} catch (_error) {}
				leftY = imageY + imageSize + 16;
			}
		};

		doc.on("pageAdded", () => {
			pageIndex += 1;
			startPage(false);
		});

		startPage(true);

		const fullName = toUpper(cv.fullName || "");
		if (fullName) {
			doc.font("Helvetica-Bold").fontSize(TITLE_SIZE).fillColor("black");
			rightY = writeRight(doc, rightX, rightY, rightWidth, fullName) + 10;
		}

		const documento = [
			cv?.datosSensibles?.tipoDocumento,
			cv?.datosSensibles?.numeroDocumento,
		]
			.filter(Boolean)
			.join(" ");
		const ciudadValue = cv?.ciudad && cv?.pais ? `${cv.ciudad}, ${cv.pais}` : cv?.ciudad || cv?.pais;
		const contactItems = [
			{ label: "DOCUMENTO", value: documento },
			{ label: "CIUDAD", value: ciudadValue },
			{ label: "TELEFONO", value: cv?.telefono },
			{ label: "EMAIL", value: cv?.emailContacto },
			{ label: "LINKEDIN/GITHUB", value: cv?.portafolio },
		].filter((item) => item.value);

		for (const item of contactItems) {
			doc.font("Helvetica-Bold").fontSize(BODY_SIZE).fillColor(SIDEBAR_TEXT);
			leftY = writeLeft(doc, leftContentX, leftY, item.label) + 2;
			doc.font("Helvetica").fontSize(BODY_SIZE).fillColor(SIDEBAR_TEXT);
			leftY = writeLeft(doc, leftContentX, leftY, item.value) + 8;
		}

		leftY = writeLeftSeparator(doc, leftContentX, leftY);
		leftY = writeLeftTitle(doc, leftContentX, leftY, "Aptitudes");
		leftY = renderLeftBullets(doc, leftContentX, leftY, splitList(cv?.habilidadesBlandas));
	leftY = writeLeftSeparator(doc, leftContentX, leftY);
	leftY = writeLeftTitle(doc, leftContentX, leftY, "Resumen Profesional");
	const resumen = safeText(cv?.resumenProfesional) || "-";
	doc.font("Helvetica").fontSize(BODY_SIZE).fillColor(SIDEBAR_TEXT);
	leftY = writeLeft(doc, leftContentX, leftY, resumen, { align: "left" }) + 6;

	leftY = writeLeftSeparator(doc, leftContentX, leftY);
	leftY = writeLeftTitle(doc, leftContentX, leftY, "Referencias");
	leftY = renderLeftBullets(
		doc,
		leftContentX,
		leftY,
		buildReferenceLines(cv?.referenciasLaborales),
	) + 4;

	rightY = drawRightSeparator(doc, rightX, rightWidth, rightY);
		rightY = renderRightTitle(
			doc,
			rightX,
			rightY,
			rightWidth,
			"Habilidades Informaticas",
		);
		rightY = renderRightBullets(
			doc,
			rightX,
			rightY,
			rightWidth,
			splitList(cv?.habilidades),
		);

		rightY = drawRightSeparator(doc, rightX, rightWidth, rightY);
		rightY = renderRightTitle(
			doc,
			rightX,
			rightY,
			rightWidth,
			"Cursos y Certificados",
		);
		rightY = renderRightBullets(
			doc,
			rightX,
			rightY,
			rightWidth,
			splitList(cv?.certificaciones),
		);

		rightY = drawRightSeparator(doc, rightX, rightWidth, rightY);
		rightY = renderWorkExperience(doc, rightX, rightY, rightWidth, cv?.experiencia);

		rightY = drawRightSeparator(doc, rightX, rightWidth, rightY);
		rightY = renderRightTitle(doc, rightX, rightY, rightWidth, "Formacion");
		const educationBlocks = splitBlocks(cv?.educacion);
		if (!educationBlocks.length) {
			rightY = renderRightBullets(doc, rightX, rightY, rightWidth, []);
		} else {
			for (const block of educationBlocks) {
				const institution = block[0] ? toUpper(block[0]) : "";
				if (institution) {
					doc.font("Helvetica-Bold").fontSize(BODY_SIZE + 1).fillColor("black");
					rightY = writeRight(doc, rightX, rightY, rightWidth, institution) + 2;
				}
				const rest = block.slice(1);
				if (rest.length) {
					doc.font("Helvetica").fontSize(BODY_SIZE).fillColor("black");
					for (const line of rest) {
						rightY = writeRight(doc, rightX, rightY, rightWidth, line) + 2;
					}
			}
			rightY += 6;
		}
	}


		doc.end();
		await done;
		const buffer = Buffer.concat(chunks);
		return { buffer, mime: "application/pdf", size: buffer.length };
	}
}
