// Vidéo de démonstration du parcours élève, enregistrée sur l'application lancée par Docker.
// À gauche l'écran projeté du formateur, à droite le téléphone de l'élève :
// appel, scan du QR code, code à 6 chiffres, signature d'artiste (un dessin en plusieurs couleurs).
//
// Lancement, à la racine du dépôt, avec `docker compose up` déjà lancé :
//   npm run video
// Résultat : public/video/parcours-eleve.webm
//
// Le scan est simulé : Chromium reçoit une fausse caméra qui filme le QR code projeté,
// et c'est bien le lecteur de l'application qui le lit.
// Le seed est relancé au début : les séances de démo en cours repartent de zéro.
import { execSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "@playwright/test";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.EMARGEO_URL ?? "http://localhost:3000";
const SORTIE = join(RACINE, "public", "video", "parcours-eleve.webm");
const TMP = mkdtempSync(join(tmpdir(), "emargeo-video-"));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Le dessin : une petite maison au soleil, une couleur par élément ---
// Coordonnées rapportées à la largeur de la zone (comme ZoneSignature) : x de 0 à 1, y de 0 à 0,6.

/** Ellipse fermée, parcourue depuis le haut. */
function ellipse(cx, cy, rx, ry, n = 40) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

/** Ligne brisée, découpée en petits pas pour que le geste soit visible. */
function ligne(...points) {
  const res = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const pas = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.01));
    for (let k = 1; k <= pas; k++) res.push([x0 + ((x1 - x0) * k) / pas, y0 + ((y1 - y0) * k) / pas]);
  }
  return res;
}

/** Rayons du soleil, de `r1` à `r2` autour du centre. */
const rayons = (cx, cy, r1, r2, n = 8) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return ligne([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)], [cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)]);
  });

const DESSIN = [
  { couleur: "Noir", traits: [ligne([0.32, 0.3], [0.32, 0.55], [0.6, 0.55], [0.6, 0.3], [0.32, 0.3])] }, // murs
  { couleur: "Rouge", traits: [ligne([0.29, 0.31], [0.46, 0.15], [0.63, 0.31])] }, // toit
  { couleur: "Bleu", traits: [
    ligne([0.36, 0.36], [0.43, 0.36], [0.43, 0.42], [0.36, 0.42], [0.36, 0.36]), // fenêtre
    ligne([0.395, 0.36], [0.395, 0.42]),
    ligne([0.36, 0.39], [0.43, 0.39]),
  ] },
  { couleur: "Violet", traits: [ligne([0.49, 0.55], [0.49, 0.42], [0.56, 0.42], [0.56, 0.55])] }, // porte
  { couleur: "Vert", traits: [
    ligne([0.1, 0.55], [0.9, 0.55]), // herbe
    ligne([0.75, 0.55], [0.75, 0.42]), // arbre
    ellipse(0.75, 0.36, 0.06, 0.07),
  ] },
  { couleur: "Rouge", traits: [ellipse(0.16, 0.13, 0.045, 0.045), ...rayons(0.16, 0.13, 0.065, 0.1)] }, // soleil
];

/** Un trait à la souris, à vitesse de main. */
async function tracer(page, boite, points) {
  const xy = ([x, y]) => [boite.x + x * boite.width, boite.y + y * boite.width];
  await page.mouse.move(...xy(points[0]));
  await page.mouse.down();
  for (const p of points.slice(1)) {
    await page.mouse.move(...xy(p));
    await pause(10);
  }
  await page.mouse.up();
  await pause(150);
}

async function connexion(page, username) {
  await page.goto(`${BASE}/connexion`);
  await pause(800);
  await page.locator("#username").pressSequentially(username, { delay: 70 });
  await page.locator("#password").pressSequentially("demo1234", { delay: 70 });
  await pause(500);
  await page.locator("button[type=submit]").click();
}

// --- Séances de démo remises à zéro (comme au lancement de Docker) ---
execSync("docker compose exec -T app node_modules/.bin/prisma db seed", { cwd: RACINE, stdio: "ignore" });

// --- Formateur : ouvre la séance en cours et marque Lucas présent ---
const navFormateur = await chromium.launch();
const ctxF = await navFormateur.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: join(TMP, "formateur"), size: { width: 1280, height: 800 } },
});
const debutF = Date.now();
const f = await ctxF.newPage();
await connexion(f, "sophie.bernard");
await f.getByRole("link", { name: /Into the Spider-Verse/ }).first().click();
const qr = f.getByRole("img", { name: "QR code de la séance" });
await qr.waitFor();
await pause(2000);
await f.getByRole("switch", { name: "Lucas Moreau présent" }).click();
await f.getByRole("listitem").filter({ hasText: "Lucas Moreau" }).getByText("Présent", { exact: true }).waitFor();
await pause(1000);

// Fausse caméra du téléphone : le QR projeté, en MJPEG. Au moins 640 px de haut, sinon le lecteur refuse la caméra.
const cadre = await navFormateur.newPage({ viewport: { width: 720, height: 720 } });
await cadre.setContent(
  `<body style="margin:0;background:#ddd;display:grid;place-items:center;height:720px">
     <img src="data:image/png;base64,${(await qr.screenshot()).toString("base64")}" style="height:560px">
   </body>`,
);
const camera = join(TMP, "camera.mjpeg");
writeFileSync(camera, Buffer.concat(Array(60).fill(await cadre.screenshot({ type: "jpeg", quality: 90 }))));
await cadre.close();

// --- Élève sur téléphone ---
const navEleve = await chromium.launch({
  args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${camera}`],
});
const tel = devices["Pixel 7"];
const ctxE = await navEleve.newContext({
  ...tel,
  permissions: ["camera"],
  recordVideo: { dir: join(TMP, "eleve"), size: tel.viewport },
});
const debutE = Date.now();
const e = await ctxE.newPage();
await connexion(e, "lucas.moreau");
const scanner = e.getByRole("link", { name: "Scanner le QR code" }).first();
await scanner.waitFor();
await pause(2500);
await scanner.click();
await e.waitForURL(/\/code\?token=/, { timeout: 30_000 });
await pause(2000);

// Le formateur termine l'appel et affiche le code, que l'élève recopie.
await f.getByRole("button", { name: "Afficher le code" }).click();
await f.waitForFunction(() =>
  [...document.querySelectorAll('[aria-label="Code à saisir"] > div')].every((d) => d.textContent.trim()),
);
await pause(2000);
const code = (await f.locator('[aria-label="Code à saisir"] > div').allTextContents()).join("");
await e.getByLabel(/code à 6 chiffres/i).pressSequentially(code, { delay: 300 });
await e.waitForURL(/\/signature$/, { timeout: 15_000 }).catch(async (err) => { await e.screenshot({ path: join(TMP, "debug-code.png") }); console.log("DEBUG", TMP, code); throw err; });
await pause(2000);

// Signature d'artiste : une maison au soleil, couleur par couleur, avec un trait raté annulé.
const zone = e.getByLabel("Zone de signature : dessine ta signature d'artiste");
await zone.scrollIntoViewIfNeeded();
const boite = await zone.boundingBox();
for (const [i, { couleur, traits }] of DESSIN.entries()) {
  await e.getByRole("button", { name: couleur, exact: true }).click();
  await pause(400);
  for (const t of traits) await tracer(e, boite, t);
  if (i === 0) {
    await tracer(e, boite, ligne([0.75, 0.3], [0.85, 0.5], [0.9, 0.35])); // trait raté...
    await pause(600);
    await e.getByRole("button", { name: "Annuler le dernier trait" }).click(); // ... annulé
    await pause(600);
  }
}
await pause(2000);
await e.getByRole("button", { name: "Envoyer ma signature" }).click();
await e.getByText("Ta présence est enregistrée").waitFor();
await pause(2500);

// Côté formateur, Lucas passe à « A signé ».
await f.reload();
await f.getByText("A signé").waitFor({ timeout: 10_000 });
await pause(3000);

const videoE = e.video();
const videoF = f.video();
await ctxE.close();
await ctxF.close();
await navEleve.close();

// --- Montage : les deux écrans côte à côte, synchronisés ---
const navMontage = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const ctxM = await navMontage.newContext({
  viewport: { width: 1600, height: 820 },
  recordVideo: { dir: join(TMP, "montage"), size: { width: 1600, height: 820 } },
});
const m = await ctxM.newPage();
await m.setContent(`
  <body style="margin:0;background:#1c1a17;color:#fffdf7;font:600 20px system-ui;display:flex;gap:24px;padding:20px;box-sizing:border-box;height:820px">
    <div style="flex:1;display:flex;flex-direction:column;gap:8px">Écran projeté du formateur (Sophie)
      <video id="f" muted style="width:100%;border-radius:12px;background:#000"></video></div>
    <div style="display:flex;flex-direction:column;gap:8px">Téléphone de l'élève (Lucas)
      <video id="e" muted style="height:720px;border-radius:24px;background:#000"></video></div>
  </body>`);
const video = async (v) => `data:video/webm;base64,${readFileSync(await v.path()).toString("base64")}`;
await m.evaluate(
  async ({ sf, se, decalage }) => {
    const vf = document.getElementById("f");
    const ve = document.getElementById("e");
    vf.src = sf;
    ve.src = se;
    await Promise.all([vf, ve].map((v) => new Promise((r) => (v.oncanplay = r))));
    vf.play();
    setTimeout(() => ve.play(), decalage);
    await new Promise((r) => (vf.onended = r));
  },
  { sf: await video(videoF), se: await video(videoE), decalage: debutE - debutF },
);
await pause(1000);
const videoM = m.video();
await ctxM.close();
await navMontage.close();
await navFormateur.close();

mkdirSync(dirname(SORTIE), { recursive: true });
copyFileSync(await videoM.path(), SORTIE);
rmSync(TMP, { recursive: true, force: true });
console.log("Vidéo : public/video/parcours-eleve.webm");
