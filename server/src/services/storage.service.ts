import fs from 'fs';
import path from 'path';
import { uploadImage, deleteImage } from './cloudinaryService';
import AppError from '../utils/AppError';

export interface UploadedFile {
    url: string;
    key: string;
}

export class StorageService {
    private useCloudinary: boolean;

    constructor() {
        this.useCloudinary = !!(
            process.env.CLOUDINARY_CLOUD_NAME &&
            process.env.CLOUDINARY_API_KEY &&
            process.env.CLOUDINARY_API_SECRET
        );
    }

    /**
     * Upload file buffer to appropriate storage engine
     */
    async upload(buffer: Buffer, originalName: string, folder: string = 'restaurant/uploads'): Promise<UploadedFile> {
        if (this.useCloudinary) {
            try {
                const res = await uploadImage(buffer, folder);
                return {
                    url: res.url,
                    key: res.public_id,
                };
            } catch (err) {
                console.error('Cloudinary fallback to local storage due to error:', err);
            }
        }

        // Local Storage Fallback
        const uploadDir = path.join(process.cwd(), 'uploads', folder);
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const ext = path.extname(originalName);
        const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`;
        const filePath = path.join(uploadDir, fileName);

        await fs.promises.writeFile(filePath, buffer);

        // Generate URL
        const relativePath = path.relative(process.cwd(), filePath).replace(/\\/g, '/');
        const appUrl = process.env.APP_URL || 'http://localhost:3000';
        return {
            url: `${appUrl}/${relativePath}`,
            key: filePath,
        };
    }

    /**
     * Delete file from storage engine
     */
    async delete(key: string): Promise<void> {
        if (this.useCloudinary && !key.includes('uploads')) {
            await deleteImage(key);
            return;
        }

        // Local deletion
        if (fs.existsSync(key)) {
            await fs.promises.unlink(key);
        }
    }
}

export const storageService = new StorageService();
export default storageService;
