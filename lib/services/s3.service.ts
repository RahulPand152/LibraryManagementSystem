import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export class S3Service {
  async uploadFile(fileBuffer: Buffer, filename: string, contentType: string) {
    const key = `book-covers/${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: key,
      ContentType: contentType,
      Body: fileBuffer,
    });

    await s3Client.send(command);

    // Assuming the user provided their public Cloudflare endpoint in NEXT_PUBLIC_R2_PUBLIC_URL
    const publicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL
      ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}`
      : process.env.NEXT_PUBLIC_S3_BASE_URL
        ? `${process.env.NEXT_PUBLIC_S3_BASE_URL}/${key}`
        : `https://pub-${process.env.R2_ACCOUNT_ID}.r2.dev/${key}`;

    return { publicUrl };
  }
}

export const s3Service = new S3Service();
