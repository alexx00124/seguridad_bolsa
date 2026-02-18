import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
} from "@aws-sdk/client-s3";
import {
	buildCvPdfKey,
	buildProfileImageKey,
	getS3Client,
	getS3Config,
	getSignedUrl,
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

	async deleteCvPdf(key) {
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
		const key = buildProfileImageKey(userId);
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

	async deleteProfileImage(key) {
		await this.client.send(
			new DeleteObjectCommand({
				Bucket: this.bucket,
				Key: key,
			}),
		);
	}
}
