import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import type { IStorageService, PresignedUploadResult } from "../../application/integrations/IStorageService";
import { AppError } from "../../utils/errors/AppError";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export class S3StorageService implements IStorageService {
    private readonly _s3Client: S3Client;
    private readonly _bucket: string;
    private readonly _region: string;

    constructor() {
        this._region = process.env.AWS_REGION!;
        this._bucket = process.env.AWS_S3_BUCKET!;

        this._s3Client = new S3Client({
            region: this._region,
            requestChecksumCalculation: "WHEN_REQUIRED",
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
            },
        });
    }


    async generatePresignedUploadUrl(params: { folder: string; fileName: string; contentType: string; }): Promise<PresignedUploadResult> {
        if(!ALLOWED_IMAGE_TYPES) {
            throw new AppError("Only JPG, PNG, and WEBP images are allowed", 400);
        }

        const ext = params.fileName.split(".").pop()?.toLowerCase() || "jpg";
        const key = `${params.folder}/${randomUUID()}.${ext}`;

        const command = new PutObjectCommand({
            Bucket: this._bucket,
            Key: key,
            ContentType: params.contentType,
        });

        const uploadUrl = await getSignedUrl(this._s3Client, command, { expiresIn: 300 });
        const publicUrl = uploadUrl.split("?")[0];

        return { uploadUrl, publicUrl, key };
    }
}