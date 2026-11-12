import { ImageResponse } from "next/og";

export const alt = "Moto Bacana — Rastreador para moto em Manaus. Ativação grátis.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "radial-gradient(circle at 75% 40%, #2a2100 0%, #0a0a0a 55%)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 20, height: 20, borderRadius: 999, background: "#3dff8f", boxShadow: "0 0 30px #3dff8f" }} />
          <div style={{ display: "flex", fontSize: 36, fontWeight: 900, letterSpacing: 2 }}>
            <span>MOTO</span>
            <span style={{ color: "#ffb800", marginLeft: 10 }}>BACANA</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1, letterSpacing: -1 }}>Sua moto não some.</div>
          <div style={{ fontSize: 40, marginTop: 20, color: "#c9c9cf" }}>
            Rastreador com app e bloqueio remoto em Manaus
          </div>
        </div>
        <div style={{ display: "flex", gap: 20, fontSize: 30 }}>
          <div style={{ background: "#ffb800", color: "#000", padding: "12px 24px", borderRadius: 14, fontWeight: 800 }}>
            Ativação GRÁTIS
          </div>
          <div style={{ border: "2px solid #3a3a40", padding: "12px 24px", borderRadius: 14 }}>A partir de R$ 59/mês</div>
        </div>
      </div>
    ),
    size,
  );
}
