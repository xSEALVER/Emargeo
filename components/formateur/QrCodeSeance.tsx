// QR code de la séance (EF-11), rendu sur le serveur en SVG.
// Il ne change pas pendant la séance : pas besoin de le recalculer côté navigateur.
import QRCode from "qrcode";

export async function QrCodeSeance({ url }: { url: string }) {
  const svg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#1C1A17", light: "#FFFDF7" }, // couleurs du thème, contraste 16:1
  });
  return (
    <div
      role="img"
      aria-label="QR code de la séance"
      className="aspect-square w-full rounded-2xl border-2 border-foreground bg-card p-4 [&>svg]:size-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
