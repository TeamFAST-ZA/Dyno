import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #18181b 0%, #09090b 100%)",
          borderRadius: 38,
          border: "6px solid #dc2626",
          color: "#ffffff",
          fontSize: 82,
          fontWeight: 900,
          letterSpacing: "-0.04em",
        }}
      >
        D<span style={{ color: "#f59e0b" }}>P</span>
      </div>
    ),
    { ...size }
  );
}
