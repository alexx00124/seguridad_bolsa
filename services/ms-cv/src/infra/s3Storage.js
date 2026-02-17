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

export const validatePdfUpload = ({ mimeType, size }) => {
	if (mimeType && mimeType !== PDF_MIME) {
		return "Solo se permite PDF (application/pdf).";
	}
	if (size && size > MAX_PDF_SIZE_BYTES) {
		return "El PDF supera el máximo permitido (10 MB).";
	}
	return null;
};

export const validateProfileImageUpload = ({ mimeType, size }) => {
	if (mimeType && mimeType !== PROFILE_IMAGE_MIME) {
		return "Solo se permite imagen PNG (image/png).";
	}
	if (size && size > MAX_PROFILE_IMAGE_SIZE_BYTES) {
		return "La imagen supera el máximo permitido (2 MB).";
	}
	return null;
};

export const s3Limits = {
	PDF_MIME,
	PROFILE_IMAGE_MIME,
	MAX_PDF_SIZE_BYTES,
	MAX_PROFILE_IMAGE_SIZE_BYTES,
};

export { getSignedUrl };
