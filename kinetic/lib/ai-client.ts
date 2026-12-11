export type OpenStudioAIOptions = {
  tab?: "copilot" | "desk-audit";
  prompt?: string;
  sampleImageUrl?: string;
};

export function openStudioAI(options?: OpenStudioAIOptions) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("open-studio-ai", { detail: options }));
}

export async function compressImageToJpegBase64(
  source: File | string
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  let dataUrl: string;

  if (typeof source === "string") {
    const res = await fetch(source);
    if (!res.ok) throw new Error("Failed to load sample image");
    const blob = await res.blob();
    dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read sample image"));
      reader.readAsDataURL(blob);
    });
  } else {
    dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read image"));
      reader.readAsDataURL(source);
    });
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Invalid image file"));
    image.src = dataUrl;
  });

  const maxDimension = 1280;
  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const base64 = dataUrl.split(",")[1] || "";
    return { base64, mimeType: "image/jpeg", previewUrl: dataUrl };
  }

  ctx.drawImage(img, 0, 0, width, height);
  const compressedUrl = canvas.toDataURL("image/jpeg", 0.84);
  return {
    base64: compressedUrl.split(",")[1] || "",
    mimeType: "image/jpeg",
    previewUrl: compressedUrl,
  };
}
