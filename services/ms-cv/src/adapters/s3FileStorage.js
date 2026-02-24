import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
} from "@aws-sdk/client-s3";
import {
	buildAttachmentKey,
	buildCvPdfKey,
	buildGeneratedPdfKey,
	buildProfileImageKey,
	getS3Client,
	getS3Config,
	getSignedUrl,
	validateAttachmentUpload,
	validatePdfUpload,
	validateProfileImageUpload,
} from "../infra/s3Storage.js";

const SIGNED_URL_TTL_SECONDS = 900;

export class S3FileStorage {
	constructor() {
		const { bucket } = getS3Config();
		this.bucket = bucket;
		this.client = getS3Client();
	}

	async uploadCvPdf(userId, file) {
		const error = validatePdfUpload({
			mimeType: file?.mimetype,
			size: file?.size,
			originalName: file?.originalname,
			buffer: file?.buffer,
		});
		if (error) {
			const err = new Error(error);
			err.code = "INVALID_FILE";
			throw err;
		}
		const key = buildCvPdfKey(userId);
		await this.client.send(
			new PutObjectCommand({
				Bucket: this.bucket,
				Key: key,
				Body: file.buffer,
				ContentType: file.mimetype,
			}),
		);
		return { key, mime: file.mimetype, size: file.size };
	}

	async getCvPdfUrl(key) {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key,
		});
		return getSignedUrl(this.client, command, {
			expiresIn: SIGNED_URL_TTL_SECONDS,
		});
	}

	async getCvPdfContent(key) {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key,
		});
		const response = await this.client.send(command);
		const chunks = [];
		for await (const chunk of response.Body) {
			chunks.push(chunk);
		}
		return {
			buffer: Buffer.concat(chunks),
			contentType: response.ContentType,
			contentLength: response.ContentLength,
		};
	}

	async deleteCvPdf(key) {
		await this.client.send(
			new DeleteObjectCommand({
				Bucket: this.bucket,
				Key: key,
			}),
		);
	}

	async uploadGeneratedPdf(userId, hash, buffer) {
		const key = buildGeneratedPdfKey(userId, hash);
		await this.client.send(
			new PutObjectCommand({
				Bucket: this.bucket,
				Key: key,
				Body: buffer,
				ContentType: "application/pdf",
			}),
		);
		return { key, mime: "application/pdf", size: buffer.length };
	}

	async getGeneratedPdfUrl(key) {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key,
		});
		return getSignedUrl(this.client, command, {
			expiresIn: SIGNED_URL_TTL_SECONDS,
		});
	}

	async getGeneratedPdfContent(key) {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key,
		});
		const response = await this.client.send(command);
		const chunks = [];
		for await (const chunk of response.Body) {
			chunks.push(chunk);
		}
		return {
			buffer: Buffer.concat(chunks),
			contentType: response.ContentType,
			contentLength: response.ContentLength,
		};
	}

	async deleteGeneratedPdf(key) {
		await this.client.send(
			new DeleteObjectCommand({
				Bucket: this.bucket,
				Key: key,
			}),
		);
	}

	async uploadProfileImage(userId, file) {
		const error = validateProfileImageUpload({
			mimeType: file?.mimetype,
			size: file?.size,
			originalName: file?.originalname,
			buffer: file?.buffer,
		});
		if (error) {
			const err = new Error(error);
			err.code = "INVALID_FILE";
			throw err;
		}

		// Determinar extensión según el tipo MIME
		let extension = "png";
		if (file.mimetype === "image/jpeg" || file.mimetype === "image/jpg") {
			extension = "jpg";
		}

		const key = buildProfileImageKey(userId, extension);
		await this.client.send(
			new PutObjectCommand({
				Bucket: this.bucket,
				Key: key,
				Body: file.buffer,
				ContentType: file.mimetype,
			}),
		);
		return { key, mime: file.mimetype, size: file.size };
	}

	async getProfileImageUrl(key) {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key,
		});
		return getSignedUrl(this.client, command, {
			expiresIn: SIGNED_URL_TTL_SECONDS,
		});
	}

	async getProfileImageContent(key) {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key,
		});
		const response = await this.client.send(command);
		const chunks = [];
		for await (const chunk of response.Body) {
			chunks.push(chunk);
		}
		return {
			buffer: Buffer.concat(chunks),
			contentType: response.ContentType,
			contentLength: response.ContentLength,
		};
	}

	async deleteProfileImage(key) {
		await this.client.send(
			new DeleteObjectCommand({
				Bucket: this.bucket,
				Key: key,
			}),
		);
	}

	async uploadAttachment(userId, attachmentId, file) {
		const error = validateAttachmentUpload({
			mimeType: file?.mimetype,
			size: file?.size,
			originalName: file?.originalname,
			buffer: file?.buffer,
		});
		if (error) {
			const err = new Error(error);
			err.code = "INVALID_FILE";
			throw err;
		}

		const extension = resolveAttachmentExtension(file?.mimetype, file?.originalname);
		const key = buildAttachmentKey(userId, attachmentId, extension);
		await this.client.send(
			new PutObjectCommand({
				Bucket: this.bucket,
				Key: key,
				Body: file.buffer,
				ContentType: file.mimetype,
			}),
		);
		return {
			key,
			mime: file.mimetype,
			size: file.size,
			originalName: file.originalname || null,
		};
	}

	async getAttachmentUrl(key) {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key,
		});
		return getSignedUrl(this.client, command, {
			expiresIn: SIGNED_URL_TTL_SECONDS,
		});
	}

	async getAttachmentContent(key) {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key,
		});
		const response = await this.client.send(command);
		const chunks = [];
		for await (const chunk of response.Body) {
			chunks.push(chunk);
		}
		return {
			buffer: Buffer.concat(chunks),
			contentType: response.ContentType,
			contentLength: response.ContentLength,
		};
	}

	async deleteAttachment(key) {
		await this.client.send(
			new DeleteObjectCommand({
				Bucket: this.bucket,
				Key: key,
			}),
		);
	}
}

const resolveAttachmentExtension = (mimeType, originalName) => {
	if (mimeType === "application/pdf") {
		return "pdf";
	}
	if (mimeType === "image/png") {
		return "png";
	}
	if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
		return "jpg";
	}
	if (mimeType === "image/webp") {
		return "webp";
	}
	const lowerName = originalName?.toLowerCase() || "";
	if (lowerName.endsWith(".pdf")) {
		return "pdf";
	}
	if (lowerName.endsWith(".png")) {
		return "png";
	}
	if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) {
		return "jpg";
	}
	if (lowerName.endsWith(".webp")) {
		return "webp";
	}
	return "bin";
};
