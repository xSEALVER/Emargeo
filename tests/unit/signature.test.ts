import { describe, expect, it } from "vitest";
import { cheminDepuisQr } from "@/lib/qr-lien";
import { SIGNATURE_TAILLE_MAX } from "@/lib/rules/durees";
import {
  etatAppelPourSigner,
  etatPourFormateur,
  etatSignatures,
  signerAvant,
  tropDEssais,
} from "@/lib/rules/signature";
import { problemeImage } from "@/lib/signature-image";
import { pngDataUrl, signaturePng, signatureVidePng } from "../support/png";

const debut = new Date("2026-12-17T08:00:00Z"); // 9 h à Paris
const min = (n: number) => new Date(debut.getTime() + n * 60_000);

describe("état d'une séance sur l'accueil du formateur", () => {
  const seance = { startsAt: debut, endsAt: min(240), signaturesClosedAt: null };

  it("à venir, signatures ouvertes 15 minutes, en cours, puis terminée", () => {
    expect(etatPourFormateur(seance, min(-1))).toBe("a-venir");
    expect(etatPourFormateur(seance, min(0))).toBe("signatures-ouvertes");
    expect(etatPourFormateur(seance, min(15))).toBe("en-cours");
    expect(etatPourFormateur(seance, min(240))).toBe("terminee");
  });

  it("EF-14 : en cours dès que le formateur ferme les signatures", () => {
    expect(etatPourFormateur({ ...seance, signaturesClosedAt: min(5) }, min(6))).toBe("en-cours");
  });
});

describe("ouverture des signatures (EF-14, EF-55)", () => {
  const ouverte = { startsAt: debut, signaturesClosedAt: null };

  it("refuse avant le début", () => {
    expect(etatSignatures(ouverte, min(-1))).toBe("PAS_COMMENCEE");
  });

  it("accepte du début jusqu'à 15 minutes après", () => {
    expect(etatSignatures(ouverte, min(0))).toBe("OUVERTES");
    expect(etatSignatures(ouverte, new Date(min(15).getTime() - 1))).toBe("OUVERTES");
  });

  it("refuse à partir de 15 minutes : trop tard", () => {
    expect(etatSignatures(ouverte, min(15))).toBe("TROP_TARD");
  });

  it("refuse dès la fermeture par le formateur", () => {
    const fermee = { startsAt: debut, signaturesClosedAt: min(5) };
    expect(etatSignatures(fermee, min(4))).toBe("OUVERTES");
    expect(etatSignatures(fermee, min(5))).toBe("SIGNATURES_FERMEES");
  });
});

describe("appel avant de signer (EF-58)", () => {
  it("seul un élève marqué présent peut signer", () => {
    expect(etatAppelPourSigner(true)).toBe("OK");
    expect(etatAppelPourSigner(false)).toBe("ELEVE_ABSENT");
    expect(etatAppelPourSigner(null)).toBe("APPEL_NON_FAIT");
  });
});

describe("essais et délai (EF-23, EF-24)", () => {
  it("refuse le 6e essai de la minute", () => {
    expect(tropDEssais(4)).toBe(false);
    expect(tropDEssais(5)).toBe(true);
  });

  it("laisse 3 minutes pour signer", () => {
    expect(signerAvant(min(2))).toEqual(min(5));
  });
});

describe("QR code scanné (EF-20, EF-29)", () => {
  const origine = "https://emargeo.example";

  it("ouvre la page du code d'une séance Emargeo", () => {
    expect(cheminDepuisQr(`${origine}/etudiant/seances/sophie-b3-2026-12-17-matin/code?token=Ab_9-x`, origine)).toBe(
      "/etudiant/seances/sophie-b3-2026-12-17-matin/code?token=Ab_9-x",
    );
  });

  it("refuse un autre site, même avec le même chemin", () => {
    expect(cheminDepuisQr("https://pirate.example/etudiant/seances/a/code?token=x", origine)).toBeNull();
    expect(cheminDepuisQr("http://emargeo.example/etudiant/seances/a/code?token=x", origine)).toBeNull();
  });

  it("refuse un autre chemin, un jeton absent ou bizarre, et du texte", () => {
    expect(cheminDepuisQr(`${origine}/admin`, origine)).toBeNull();
    expect(cheminDepuisQr(`${origine}/etudiant/seances/a/code`, origine)).toBeNull();
    expect(cheminDepuisQr(`${origine}/etudiant/seances/a/code?token=a%2Fb`, origine)).toBeNull();
    expect(cheminDepuisQr(`${origine}/etudiant/seances/a%2F..%2Fadmin/code?token=x`, origine)).toBeNull();
    expect(cheminDepuisQr("bonjour", origine)).toBeNull();
    expect(cheminDepuisQr("javascript:alert(1)", origine)).toBeNull();
  });
});

describe("image de signature (EF-27, EQ-11)", () => {
  it("accepte une signature dessinée, avec ou sans filtre PNG", () => {
    expect(problemeImage(signaturePng(0))).toBeNull();
    expect(problemeImage(signaturePng(1))).toBeNull();
  });

  it("refuse une zone vide", () => {
    expect(problemeImage(signatureVidePng())).toBe("SIGNATURE_VIDE");
  });

  it("refuse une image trop lourde", () => {
    expect(problemeImage(`data:image/png;base64,${"A".repeat(SIGNATURE_TAILLE_MAX)}`)).toBe("SIGNATURE_TROP_LOURDE");
  });

  it("refuse ce qui n'est pas un PNG lisible", () => {
    expect(problemeImage("bonjour")).toBe("IMAGE_INVALIDE");
    expect(problemeImage("data:image/jpeg;base64,AAAA")).toBe("IMAGE_INVALIDE");
    expect(problemeImage("data:image/png;base64,AAAA")).toBe("IMAGE_INVALIDE");
    expect(problemeImage("data:image/png;base64,@@@")).toBe("IMAGE_INVALIDE");
    const tronquee = signaturePng().slice(0, -40);
    expect(problemeImage(tronquee)).toBe("IMAGE_INVALIDE");
  });

  it("refuse une image annoncée immense (bombe de décompression)", () => {
    const petite = pngDataUrl(1, 1, () => [0, 0, 0, 255]);
    const octets = Buffer.from(petite.split(",")[1], "base64");
    octets.writeUInt32BE(100_000, 16); // largeur
    octets.writeUInt32BE(100_000, 20); // hauteur
    expect(problemeImage(`data:image/png;base64,${octets.toString("base64")}`)).toBe("IMAGE_INVALIDE");
  });
});
