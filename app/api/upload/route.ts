import { NextRequest, NextResponse } from "next/server";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { r2, R2_BUCKET, R2_PUBLIC_URL } from "@/lib/cloudflare/r2";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(req: NextRequest) {
  try {
    const { files } = await req.json();

    if (!Array.isArray(files) || files.length === 0) {
      return NextResponse.json(
        { message: "No files provided" },
        { status: 400 },
      );
    }

    const uploads = await Promise.all(
      files.map(async (file: { name: string; type: string; size: number }) => {
        const extension = ALLOWED_TYPES[file.type];

        if (!extension) {
          throw new Error(`Unsupported image type: ${file.type}`);
        }

        if (file.size > MAX_FILE_SIZE || file.size <= 0) {
          throw new Error(`${file.name} exceeds the 10MB limit or is empty`);
        }

        const key = `uploads/${randomUUID()}.${extension}`;

        const command = new PutObjectCommand({
          Bucket: R2_BUCKET,
          Key: key,
          ContentType: file.type,
        });

        const uploadUrl = await getSignedUrl(r2, command, {
          expiresIn: 300,
        });

        return {
          uploadUrl,
          key,
          imageUrl: `${R2_PUBLIC_URL}/${key}`,
          contentType: file.type,
        };
      }),
    );

    return NextResponse.json({
      success: true,
      data: uploads,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not initialize uploads";

    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { key } = await req.json();

    if (
      typeof key !== "string" ||
      !key.startsWith("uploads/") ||
      key.includes("..")
    ) {
      return NextResponse.json(
        { message: "Invalid image key" },
        { status: 400 },
      );
    }

    await r2.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
      }),
    );

    return NextResponse.json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error("R2 delete error:", error);

    return NextResponse.json(
      { success: false, message: "Could not delete image" },
      { status: 500 },
    );
  }
}
