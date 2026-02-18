import pdfParse from "pdf-parse";

const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_REGEX = /\b\d{7,15}\b/;

export class PdfCvExtractor {
	async extractFromPdf(buffer) {
		if (!buffer) {
			return {};
		}
		const data = await pdfParse(buffer);
		const text = String(data?.text || "");
		if (!text.trim()) {
			return {};
		}
		const lines = text
			.split(/\r?\n/)
			.map((line) => line.trim())
			.filter(Boolean);

		const emailMatch = text.match(EMAIL_REGEX);
		const phoneMatch = text.match(PHONE_REGEX);
		const nameLine = findNameLine(lines);
		const nameParts = nameLine ? parseFullName(nameLine) : {};

		return {
			...nameParts,
			emailContacto: emailMatch?.[0] || null,
			telefono: phoneMatch?.[0] || null,
		};
	}
}

const findNameLine = (lines) => {
	for (const line of lines.slice(0, 5)) {
		if (line.length < 4 || line.length > 80) {
			continue;
		}
		if (EMAIL_REGEX.test(line) || PHONE_REGEX.test(line)) {
			continue;
		}
		if (!/^[A-Za-zÀ-ÿ\s]+$/.test(line)) {
			continue;
		}
		return line;
	}
	return null;
};

const parseFullName = (fullName) => {
	const clean = String(fullName || "").trim().replace(/\s+/g, " ");
	const parts = clean.split(" ");
	if (parts.length === 1) {
		return { primerNombre: parts[0] };
	}
	if (parts.length === 2) {
		return { primerNombre: parts[0], primerApellido: parts[1] };
	}
	if (parts.length === 3) {
		return {
			primerNombre: parts[0],
			segundoNombre: parts[1],
			primerApellido: parts[2],
		};
	}
	return {
		primerNombre: parts[0],
		segundoNombre: parts[1],
		primerApellido: parts[parts.length - 2],
		segundoApellido: parts[parts.length - 1],
	};
};
