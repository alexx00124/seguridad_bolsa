import { S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const DEFAULT_REGION = "us-east-1";
const PDF_MIME = "application/pdf";
const PROFILE_IMAGE_MIME = "image/png";
const sizeFromEnv = (name, fallback) => {
	const raw = Number.parseInt(process.env[name], 10);
	return Number.isFinite(raw) && raw > 0 ? raw : fallback;
};
const MAX_PDF_SIZE_BYTES = sizeFromEnv(
	"CV_MAX_PDF_SIZE_BYTES",
	10 * 1024 * 1024,
);
const MAX_PROFILE_IMAGE_SIZE_BYTES = sizeFromEnv(
	"CV_MAX_PROFILE_IMAGE_SIZE_BYTES",
	2 * 1024 * 1024,
);
const MAX_ATTACHMENT_SIZE_BYTES = sizeFromEnv(
	"CV_MAX_ATTACHMENT_SIZE_BYTES",
	10 * 1024 * 1024,
);

let cachedClient = null;

export const getS3Config = () => {
	const bucket = process.env.S3_BUCKET;
	const region = process.env.AWS_REGION || DEFAULT_REGION;
	if (!bucket) {
		throw new Error("S3_BUCKET no configurado.");
	}
	const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
	const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
	const credentials =
		accessKeyId && secretAccessKey
			? { accessKeyId, secretAccessKey }
			: undefined;
	return { bucket, region, credentials };
};

export const getS3Client = () => {
	if (!cachedClient) {
		const { region, credentials } = getS3Config();
		cachedClient = new S3Client({ region, credentials });
	}
	return cachedClient;
};

export const buildCvPdfKey = (userId) => `cv/pdf/${userId}/cv.pdf`;
export const buildProfileImageKey = (userId, extension = "png") =>
	`cv/profile/${userId}/profile.${extension}`;
export const buildGeneratedPdfKey = (userId, hash) =>
	`cv/generated/${userId}/${hash}.pdf`;
export const buildAttachmentKey = (userId, attachmentId, extension) =>
	`cv/attachments/${userId}/${attachmentId}.${extension}`;

const isPdfBuffer = (buffer) => {
	if (!buffer || buffer.length < 4) {
		return false;
	}
	return buffer.subarray(0, 4).toString("utf8") === "%PDF";
};

const isPngBuffer = (buffer) => {
	if (!buffer || buffer.length < 8) {
		return false;
	}
	const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
	return buffer.subarray(0, 8).equals(signature);
};

const isJpegBuffer = (buffer) => {
	if (!buffer || buffer.length < 3) {
		return false;
	}
	// JPEG comienza con FF D8 FF
	return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
};

const isWebpBuffer = (buffer) => {
	if (!buffer || buffer.length < 12) {
		return false;
	}
	const riff = buffer.subarray(0, 4).toString("ascii") === "RIFF";
	const webp = buffer.subarray(8, 12).toString("ascii") === "WEBP";
	return riff && webp;
};

export const validatePdfUpload = ({ mimeType, size, originalName, buffer }) => {
	if (size && size > MAX_PDF_SIZE_BYTES) {
		return "El PDF supera el máximo permitido (10 MB).";
	}

	// Aceptar PDF por MIME type (varios tipos comunes)
	const pdfMimeTypes = [
		"application/pdf",
		"application/x-pdf",
		"application/acrobat",
		"text/pdf",
		"text/x-pdf",
	];
	if (pdfMimeTypes.includes(mimeType)) {
		return null;
	}

	// Verificar por extensión y firma del archivo
	const hasPdfExtension =
		originalName && originalName.toLowerCase().endsWith(".pdf");
	if (hasPdfExtension && isPdfBuffer(buffer)) {
		return null;
	}

	// Verificar firma sin importar extensión o MIME (fallback)
	if (isPdfBuffer(buffer)) {
		return null;
	}

	return "Solo se permite PDF (máximo 10 MB).";
};

export const validateProfileImageUpload = ({
	mimeType,
	size,
	originalName,
	buffer,
}) => {
	if (size && size > MAX_PROFILE_IMAGE_SIZE_BYTES) {
		return "La imagen supera el máximo permitido (2 MB).";
	}

	// Aceptar PNG por MIME type
	if (mimeType === "image/png") {
		return null;
	}

	// Aceptar JPEG/JPG por MIME type
	if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
		return null;
	}

	// Verificar por extensión y firma del archivo
	const lowerName = originalName?.toLowerCase() || "";

	if (lowerName.endsWith(".png") && isPngBuffer(buffer)) {
		return null;
	}

	if ((lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) && isJpegBuffer(buffer)) {
		return null;
	}

	// Verificar firma sin importar extensión (fallback)
	if (isPngBuffer(buffer) || isJpegBuffer(buffer)) {
		return null;
	}

	return "Solo se permiten imágenes PNG o JPG (máximo 2 MB).";
};

export const validateAttachmentUpload = ({
	mimeType,
	size,
	originalName,
	buffer,
}) => {
	if (size && size > MAX_ATTACHMENT_SIZE_BYTES) {
		return "El archivo supera el máximo permitido.";
	}

	const isPdf = validatePdfUpload({ mimeType, size, originalName, buffer }) === null;
	if (isPdf) {
		return null;
	}

	const imageError = validateProfileImageUpload({
		mimeType,
		size,
		originalName,
		buffer,
	});
	if (!imageError) {
		return null;
	}

	const lowerName = originalName?.toLowerCase() || "";
	if (
		mimeType === "image/webp" ||
		(lowerName.endsWith(".webp") && isWebpBuffer(buffer))
	) {
		return null;
	}

	return "Solo se permiten PDF o imágenes PNG/JPG/WEBP.";
};

export const s3Limits = {
	PDF_MIME,
	PROFILE_IMAGE_MIME,
	MAX_PDF_SIZE_BYTES,
	MAX_PROFILE_IMAGE_SIZE_BYTES,
	MAX_ATTACHMENT_SIZE_BYTES,
};

export { getSignedUrl };
