import { ImageResponse } from "next/og";
import { profile } from "@/content/site";
import { D } from "@/lib/logo";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = profile.name;

export default async function OgImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const headline =
    locale === "en" ? profile.headline.en : profile.headline.pt;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "80px",
          backgroundColor: "#012340",
          color: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 760,
          }}
        >
          <div style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2 }}>
            {profile.name}
          </div>
          <div style={{ marginTop: 20, fontSize: 30, color: "#7bbadb" }}>
            {headline}
          </div>
          <div style={{ marginTop: 40, fontSize: 24, color: "#bde3f2" }}>
            devlini.com
          </div>
        </div>
        <svg viewBox="24 44 168 168" width={280} height={280}>
          <path fill="#7bbadb" d={D} />
        </svg>
      </div>
    ),
    size,
  );
}
