export interface PresignedUploadResult {
    uploadUrl: string;
    publicUrl: string;
    key: string;
}

export interface IStorageService {
    generatePresignedUploadUrl(params: {
        folder: string;
        fileName: string;
        contentType: string;
    }): Promise<PresignedUploadResult>;
}