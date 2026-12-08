export interface UploadedImage {
  url: string;
  key: string;
}

interface PresignedUpload {
  uploadUrl: string;
  key: string;
  imageUrl: string;
  contentType: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function uploadImages(files: File[]): Promise<UploadedImage[]> {
  if (!files.length) return [];

  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error(`${file.name} is not a supported image format`);
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`${file.name} exceeds the 10MB limit`);
    }

    if (file.size === 0) {
      throw new Error(`${file.name} is empty`);
    }
  }

  const response = await fetch("/api/upload", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      files: files.map((file) => ({
        name: file.name,
        type: file.type,
        size: file.size,
      })),
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not initialize upload");
  }

  const uploads = result.data as PresignedUpload[];

  const uploadedImages = await Promise.all(
    files.map(async (file, index) => {
      const upload = uploads[index];

      const uploadResponse = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": upload.contentType,
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Failed to upload ${file.name}`);
      }

      return {
        url: upload.imageUrl,
        key: upload.key,
      };
    }),
  );

  return uploadedImages;
}

export async function deleteImage(key: string): Promise<void> {
  const response = await fetch("/api/upload", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ key }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not delete image");
  }
}
