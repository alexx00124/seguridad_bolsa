import { S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const DEFAULT_REGION = "us-east-1";
const PDF_MIME = "application/pdf";
const PROFILE_IMAGE_MIME = "image/png";
const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_PROFILE_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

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
export const buildProfileImageKey = (userId) =>
	`cv/profile/${userId}/profile.png`;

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

export const validatePdfUpload = ({ mimeType, size, originalName, buffer }) => {
	if (size && size > MAX_PDF_SIZE_BYTES) {
		return "El PDF supera el máximo permitido (10 MB).";
	}
	if (mimeType === PDF_MIME) {
		return null;
	}
	const hasPdfExtension =
		originalName && originalName.toLowerCase().endsWith(".pdf");
	if (hasPdfExtension && isPdfBuffer(buffer)) {
		return null;
	}
	return "Solo se permite PDF (application/pdf).";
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
	if (mimeType === PROFILE_IMAGE_MIME) {
		return null;
	}
	const hasPngExtension =
		originalName && originalName.toLowerCase().endsWith(".png");
	if (hasPngExtension && isPngBuffer(buffer)) {
		return null;
	}
	return "Solo se permite imagen PNG (image/png).";
};

export const s3Limits = {
	PDF_MIME,
	PROFILE_IMAGE_MIME,
	MAX_PDF_SIZE_BYTES,
	MAX_PROFILE_IMAGE_SIZE_BYTES,
};

export { getSignedUrl };
