import { ImageResponse } from "next/og";

export const alt =
  "Insider Sri Lanka Hotel Management Institute in Bandarawela";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(145deg, #140D24 0%, #211330 48%, #46266E 100%)",
          color: "#F7F3FA",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 22,
            letterSpacing: "0.18em",
            color: "#D8B875",
          }}
        >
          BANDARAWELA · SRI LANKA
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 68, lineHeight: 1.05, fontWeight: 500 }}>
            Insider Sri Lanka
          </div>
          <div style={{ fontSize: 36, marginTop: 18, color: "#F7F3FA" }}>
            Hotel Management Institute
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#C6B4E3" }}>
          Hospitality, eco-tourism, and guest communication education
        </div>
      </div>
    ),
    { ...size }
  );
}
