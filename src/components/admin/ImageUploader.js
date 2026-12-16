"use client";

import React, { useRef, useState } from "react";
import { Upload, Image as ImageIcon, X } from "lucide-react";

function compressImageToDataUrl(file, maxWidth = 520, quality = 0.65) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        let { width, height } = img;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(event.target?.result || "");
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };

      img.src = event.target?.result;
    };

    reader.readAsDataURL(file);
  });
}

export default function ImageUploader({
  value = "",
  onChange,
  lang = "ar",
  label,
  allowManualUrl = true,
  previewHeight = 150,
}) {
  const fileInputRef = useRef(null);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const t = {
    defaultLabel: lang === "ar" ? "صورة المنتج" : "Product Image",
    uploadBtn:
      lang === "ar" ? "رفع صورة من الجهاز" : "Upload Image from Device",
    changeBtn: lang === "ar" ? "تغيير الصورة" : "Change Image",
    clearBtn: lang === "ar" ? "إزالة" : "Remove",
    processing: lang === "ar" ? "جاري تجهيز الصورة..." : "Processing image...",
    invalidType:
      lang === "ar"
        ? "من فضلك اختر ملف صورة صالح (JPG, PNG, WEBP)."
        : "Please select a valid image file (JPG, PNG, WEBP).",
    tooLarge:
      lang === "ar"
        ? "حجم الملف كبير جداً (الحد الأقصى 8 ميجابايت)."
        : "File size is too large (max 8MB).",
    failed:
      lang === "ar"
        ? "تعذر قراءة الصورة، جرّب صورة أخرى."
        : "Could not process this image, try another one.",
    manualPlaceholder:
      lang === "ar"
        ? "أو اكتب مسار/رابط صورة يدوياً (/images/products/...)"
        : "Or enter an image path/URL (/images/products/...)",
    noPreview: lang === "ar" ? "لا توجد صورة مختارة" : "No image selected",
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg("");

    if (!file.type.startsWith("image/")) {
      setErrorMsg(t.invalidType);
      e.target.value = "";
      return;
    }

    const maxBytes = 8 * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMsg(t.tooLarge);
      e.target.value = "";
      return;
    }

    try {
      setProcessing(true);
      const compressedDataUrl = await compressImageToDataUrl(file);
      onChange?.(compressedDataUrl);
    } catch {
      setErrorMsg(t.failed);
    } finally {
      setProcessing(false);
      e.target.value = "";
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        <span
          style={{
            fontSize: "11.5px",
            fontWeight: 700,
            color: "#252124",
          }}
        >
          {label || t.defaultLabel}
        </span>

        {value && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              onChange?.("");
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "2px 7px",
              borderRadius: "6px",
              border: "1px solid rgba(158, 27, 50, 0.25)",
              backgroundColor: "rgba(158, 27, 50, 0.06)",
              color: "#9E1B32",
              fontSize: "10.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <X size={11} />
            <span>{t.clearBtn}</span>
          </button>
        )}
      </div>

      <div
        style={{
          width: "100%",
          height: `${previewHeight}px`,
          borderRadius: "10px",
          border: "1px dashed rgba(89, 28, 44, 0.35)",
          backgroundColor: "#F7F2EA",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {value ? (
          <img
            src={value}
            alt="Preview"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "6px",
              color: "rgba(37, 33, 36, 0.55)",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            <ImageIcon size={22} color="#591C2C" />
            <span>{t.noPreview}</span>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      <button
        type="button"
        disabled={processing}
        onClick={() => fileInputRef.current?.click()}
        style={{
          width: "100%",
          padding: "9px 12px",
          borderRadius: "8px",
          border: "1px solid #591C2C",
          backgroundColor: "#591C2C",
          color: "#F7F2EA",
          fontSize: "12.5px",
          fontWeight: 700,
          cursor: processing ? "wait" : "pointer",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "7px",
          boxSizing: "border-box",
        }}
      >
        <Upload size={14} color="#C6A77B" />
        <span>
          {processing
            ? t.processing
            : value
            ? t.changeBtn
            : t.uploadBtn}
        </span>
      </button>

      {allowManualUrl && (
        <input
          type="text"
          dir="ltr"
          value={value || ""}
          onChange={(e) => {
            setErrorMsg("");
            onChange?.(e.target.value);
          }}
          placeholder={t.manualPlaceholder}
          style={{
            width: "100%",
            padding: "8px 10px",
            borderRadius: "8px",
            border: "1px solid rgba(37, 33, 36, 0.18)",
            backgroundColor: "#FCF9F4",
            color: "#252124",
            fontSize: "12px",
            outline: "none",
            boxSizing: "border-box",
          }}
        />
      )}

      {errorMsg && (
        <div
          style={{
            fontSize: "11.5px",
            fontWeight: 700,
            color: "#9E1B32",
          }}
        >
          {errorMsg}
        </div>
      )}
    </div>
  );
}