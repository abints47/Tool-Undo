"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Camera, CameraOff, Image as ImageIcon, ScanLine } from "lucide-react";
import jsQR from "jsqr";
import { loadImage, readAsDataURL } from "@/lib/client-utils";
import CopyButton from "../CopyButton";
import { cardClass, labelClass, primaryButton, secondaryButton } from "../ui";

export default function QrScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const scanningRef = useRef(false);

  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    scanningRef.current = false;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      scanningRef.current = false;
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const tick = () => {
    if (!scanningRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(data.data, data.width, data.height, {
          inversionAttempts: "dontInvert",
        });
        if (code?.data) {
          setResult(code.data);
          setError(null);
          stopCamera();
          return;
        }
      }
    }
    frameRef.current = requestAnimationFrame(tick);
  };

  const startCamera = async () => {
    setError(null);
    setResult(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser does not support camera access.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      scanningRef.current = true;
      setScanning(true);
      frameRef.current = requestAnimationFrame(tick);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Camera unavailable: ${err.message}`
          : "Camera permission was denied."
      );
      stopCamera();
    }
  };

  const scanImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      const img = await loadImage(await readAsDataURL(file));
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 800;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(data.data, data.width, data.height);
      if (code?.data) {
        setResult(code.data);
      } else {
        setError("No QR code was found in that image.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that image.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const isLink = result ? /^https?:\/\//i.test(result) : false;

  return (
    <div className="space-y-5">
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className={cardClass}>
        <div className="relative overflow-hidden rounded-xl border border-border bg-ink/95">
          <video
            ref={videoRef}
            playsInline
            muted
            className="mx-auto max-h-80 w-full object-cover"
          />
          {!scanning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/80 text-center text-warm-100">
              <ScanLine size={34} />
              <p className="text-sm font-semibold">Camera preview is off</p>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-40 w-40 rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.15)]" />
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />

        <div className="mt-4 flex flex-wrap gap-3">
          {scanning ? (
            <button onClick={stopCamera} className={secondaryButton}>
              <CameraOff size={16} /> Stop camera
            </button>
          ) : (
            <button onClick={() => void startCamera()} className={primaryButton}>
              <Camera size={16} /> Start camera
            </button>
          )}
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={secondaryButton}
          >
            <ImageIcon size={16} /> {uploading ? "Reading…" : "Scan an image"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={(event) => void scanImage(event)}
            className="hidden"
          />
        </div>
        <p className="mt-3 text-xs text-ink-faint">
          Camera frames are decoded on this device — no video or image ever leaves your
          browser.
        </p>
      </div>

      {result && (
        <div className={cardClass}>
          <span className={labelClass}>Decoded contents</span>
          <p className="break-words rounded-xl bg-warm-50 px-4 py-3 font-mono text-sm text-ink">
            {result}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton value={result} label="Copy contents" />
            {isLink && (
              <a
                href={result}
                target="_blank"
                rel="noopener noreferrer"
                className={secondaryButton}
              >
                Open link
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
