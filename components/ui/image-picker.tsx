"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  deleteImage,
  uploadImages,
  UploadedImage,
} from "@/lib/cloudflare/uploadImage";

interface ImagePickerProps {
  value?: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  multiple?: boolean;
  maxFiles?: number;

  setIsSaving: (isSaving: boolean) => void;
}

export default function ImagePicker({
  value = [],
  onChange,
  multiple = false,
  maxFiles = 10,
  setIsSaving,
}: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<UploadedImage[]>(value);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    setError("");

    const availableSlots = multiple ? maxFiles - images.length : 1;

    if (availableSlots <= 0) {
      setError(`You can upload a maximum of ${maxFiles} images`);
      event.target.value = "";
      return;
    }

    const selectedFiles = files.slice(0, availableSlots);

    if (files.length > availableSlots) {
      setError(`Only ${availableSlots} more image(s) can be selected`);
    }

    try {
      setLoading(true);
      setIsSaving(true);
      const uploaded = await uploadImages(selectedFiles);

      const updatedImages = multiple ? [...images, ...uploaded] : uploaded;

      setImages(updatedImages);
      onChange(updatedImages);
      console.log("Uploaded images:", uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
      console.error("Image upload error:", err);
    } finally {
      setLoading(false);
      setIsSaving(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleRemove = async (image: UploadedImage) => {
    try {
      setError("");

      await deleteImage(image.key);

      const updatedImages = images.filter((item) => item.key !== image.key);

      setImages(updatedImages);
      onChange(updatedImages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete image");
    }
  };

  // console.log(images);
  return (
    <div className="w-full space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple={multiple}
        onChange={handleSelect}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={loading || (!multiple && images.length >= 1)}
        className="flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-8 transition hover:border-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="text-sm font-medium">
          {loading ? "Uploading images..." : "Click to select images"}
        </span>

        <span className="mt-1 text-xs text-gray-500">
          PNG, JPG, WEBP or GIF · Maximum 10MB per image
        </span>

        {multiple && (
          <span className="mt-1 text-xs text-gray-500">
            Maximum {maxFiles} images
          </span>
        )}
      </button>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {loading && (
        <p className="text-sm text-gray-500">
          Please wait while your images upload...
        </p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((image) => (
            <div
              key={image.key}
              className="group relative aspect-square overflow-hidden rounded-lg border"
            >
              <Image
                src={image.url}
                alt="Uploaded image"
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover"
              />

              <button
                type="button"
                onClick={() => handleRemove(image)}
                className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-xs text-white opacity-100 transition hover:bg-red-600"
                aria-label="Delete image"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
