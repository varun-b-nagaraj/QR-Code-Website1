import fs from "fs/promises";
import path from "path";
import PDFDocument from "pdfkit";

const ROOT = process.cwd();
const OUTPUT_DIR = path.join(ROOT, "public", "research-pdfs");
const CACHE_DIR = path.join(ROOT, ".cache", "research-pdf-images");

const CATEGORY_CONFIG = [
  { category: "Birds", slug: "birds", title: "Birds Reference" },
  { category: "Mammals", slug: "mammals", title: "Mammals Reference" },
  { category: "Amphibians", slug: "amphibians", title: "Amphibians Reference" },
  { category: "Fish", slug: "fish", title: "Fish Reference" },
  { category: "Reptiles", slug: "reptiles", title: "Reptiles Reference" },
  { category: "Insects", slug: "insects", title: "Insects Reference" },
];

const CATEGORY_NOTES = {
  Birds: {
    categoryInfo:
      "Birds in this park system use riparian corridors, woodland edges, and open grass patches through the year. This mix supports resident birds and seasonal migrants, with species turnover driven by water levels, canopy cover, and insect availability.",
  },
  Mammals: {
    categoryInfo:
      "Mammals here depend on connected brush cover, creek greenbelts, and low-disturbance movement routes. Community balance is shaped by predator pressure, forage quality, and edge habitat created where woodland and open park areas meet.",
  },
  Amphibians: {
    categoryInfo:
      "Amphibians are concentrated where moisture is reliable: spring runs, flood pools, and shaded creek margins. Because of their permeable skin and aquatic life stages, they are useful indicators of flow stability and local water quality.",
  },
  Fish: {
    categoryInfo:
      "Fish communities reflect habitat structure across pools, pond margins, and current breaks. Species composition is shaped by cover, depth, oxygen conditions, and food-web balance, with invasive competitors affecting long-term resilience.",
  },
  Reptiles: {
    categoryInfo:
      "Reptiles use warm basking sites near water, protected cover, and nearby nesting soils. Turtles and snakes link aquatic and terrestrial food webs by moving energy between shoreline, open water, and upland habitats.",
  },
  Insects: {
    categoryInfo:
      "Insect diversity tracks host plants, flowering continuity, and edge vegetation complexity. These species drive pollination, decomposition, and food transfer to higher trophic levels including birds, fish, reptiles, and mammals.",
  },
};

function cleanText(value, maxChars = 520) {
  if (!value) return "-";
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).trim()}...`;
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function readJson(filePath) {
  const content = await fs.readFile(filePath, "utf8");
  return JSON.parse(content);
}

async function loadInatMediaMap() {
  const mediaFile = path.join(ROOT, "data", "inat-species-media.ts");
  const source = await fs.readFile(mediaFile, "utf8");
  const match = source.match(/export const inatSpeciesMediaBySlug: Record<string, InatSpeciesMedia> = (\{[\s\S]*\});\s*$/);
  if (!match) throw new Error("Unable to parse iNaturalist media map.");
  return Function(`\"use strict\"; return (${match[1]});`)();
}

function localImagePathFromPublicUrl(url) {
  if (!url || !url.startsWith("/")) return null;
  return path.join(ROOT, "public", url.slice(1));
}

function isSupportedImageUrl(url) {
  return /\.(jpe?g|png|webp)(\?|$)/i.test(url || "");
}

function hashKey(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return `img-${Math.abs(hash)}`;
}

async function downloadImageWithCache(url) {
  const extMatch = url.match(/\.(jpe?g|png|webp)(\?|$)/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
  const cachePath = path.join(CACHE_DIR, `${hashKey(url)}.${ext}`);

  try {
    await fs.access(cachePath);
    return cachePath;
  } catch {
    // cache miss
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    const arrayBuffer = await response.arrayBuffer();
    await fs.writeFile(cachePath, Buffer.from(arrayBuffer));
    return cachePath;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function resolveSpeciesImages(species, mediaEntry) {
  const selected = [];

  const push = (url, attribution, license) => {
    if (!url || selected.some((item) => item.url === url)) return;
    selected.push({
      url,
      attribution: attribution || "iNaturalist contributor",
      license: license || "",
    });
  };

  if (mediaEntry?.cover_image_url) {
    push(mediaEntry.cover_image_url, mediaEntry.cover_image_attribution, mediaEntry.cover_image_license);
  }
  for (const image of mediaEntry?.inat_additional_images || []) {
    if (selected.length >= 3) break;
    push(image.url, image.attribution, image.license);
  }

  const resolved = [];
  for (const image of selected) {
    if (!isSupportedImageUrl(image.url)) continue;
    const local = image.url.startsWith("/") ? localImagePathFromPublicUrl(image.url) : await downloadImageWithCache(image.url);
    if (!local) continue;
    resolved.push({ ...image, path: local });
    if (resolved.length >= 3) break;
  }

  if (resolved.length === 0 && species.image?.startsWith("/") && isSupportedImageUrl(species.image)) {
    const fallback = localImagePathFromPublicUrl(species.image);
    if (fallback) {
      resolved.push({
        url: species.image,
        attribution: "Local project image",
        license: "Internal project file",
        path: fallback,
      });
    }
  }

  return resolved;
}

function drawSummaryTable(doc, config, speciesList) {
  const startX = 50;
  const widths = [185, 190, 90, 75];
  const headers = ["Species", "Scientific Name", "Native Status", "Page"];
  const rowHeight = 22;

  let y = doc.y + 8;

  doc.fillColor("#2f6f3e");
  doc.rect(startX, y, widths.reduce((a, b) => a + b, 0), rowHeight).fill();
  doc.fillColor("white").font("Helvetica-Bold").fontSize(10);

  let x = startX;
  headers.forEach((header, index) => {
    doc.text(header, x + 8, y + 6, { width: widths[index] - 16, ellipsis: true });
    x += widths[index];
  });

  y += rowHeight;

  speciesList.forEach((item, index) => {
    doc.fillColor(index % 2 === 0 ? "#edf5ee" : "#dfedde");
    doc.rect(startX, y, widths.reduce((a, b) => a + b, 0), rowHeight).fill();

    const values = [
      item.commonName,
      item.scientificName,
      item.nativeStatusRaw || item.nativeStatus,
      String(index + 2),
    ];

    doc.fillColor("#1f2937").font("Helvetica").fontSize(9);
    x = startX;
    values.forEach((value, cellIndex) => {
      const destination = `${config.slug}-${item.slug}`;
      const options = {
        width: widths[cellIndex] - 16,
        ellipsis: true,
      };
      if (cellIndex === 0 || cellIndex === 3) {
        options.goTo = destination;
      }
      doc.text(value, x + 8, y + 6, options);
      x += widths[cellIndex];
    });

    y += rowHeight;
  });

  doc.moveDown(1.2);
}

function drawImageWithCaption(doc, image, x, y, width, height) {
  doc.rect(x, y, width, height).lineWidth(1).strokeColor("#cfd8cf").stroke();

  if (!image) {
    doc.font("Helvetica").fontSize(9).fillColor("#6b7280").text("Image unavailable", x + 24, y + height / 2 - 6);
    return y + height + 14;
  }

  try {
    doc.image(image.path, x + 2, y + 2, {
      fit: [width - 4, height - 4],
      align: "center",
      valign: "center",
    });
  } catch {
    doc.font("Helvetica").fontSize(9).fillColor("#6b7280").text("Image render failed", x + 20, y + height / 2 - 6);
  }

  const caption = `${image.attribution}${image.license ? ` | ${image.license}` : ""}`;
  doc.font("Helvetica").fontSize(7).fillColor("#4b5563").text(caption, x, y + height + 4, {
    width,
    ellipsis: true,
  });

  return y + height + 24;
}

async function generateCategoryPdf(config, speciesList, mediaBySlug) {
  const outputPath = path.join(OUTPUT_DIR, `${config.slug}-reference.pdf`);

  const doc = new PDFDocument({ autoFirstPage: false, margin: 50 });
  const stream = (await fs.open(outputPath, "w")).createWriteStream();

  const finishPromise = new Promise((resolve, reject) => {
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  doc.pipe(stream);

  doc.addPage({ size: "LETTER", margin: 50 });
  doc.font("Helvetica-Bold").fontSize(25).fillColor("#1f5f2f").text(config.title, { align: "left" });
  doc.moveDown(0.4);
  doc.font("Helvetica-Bold").fontSize(11).fillColor("#1f2937").text(`Category Overview: ${config.category}`);
  doc.moveDown(0.2);
  doc.font("Helvetica").fontSize(11).fillColor("#374151").text(CATEGORY_NOTES[config.category].categoryInfo, {
    width: 510,
    lineGap: 2,
  });
  doc.moveDown(0.8);

  drawSummaryTable(doc, config, speciesList);

  for (const species of speciesList) {
    doc.addPage({ size: "LETTER", margin: 50 });
    doc.addNamedDestination(`${config.slug}-${species.slug}`);

    doc.font("Helvetica-Bold").fontSize(20).fillColor("#123f2e").text(species.commonName);
    doc.moveDown(0.12);
    doc.font("Helvetica-Oblique").fontSize(13).fillColor("#4b5563").text(species.scientificName);
    doc.moveDown(0.25);

    doc.font("Helvetica").fontSize(10).fillColor("#1f2937").text(`Status: ${species.nativeStatusRaw || species.nativeStatus}`);
    doc.moveDown(0.15);
    doc.text(`Group: ${species.subcategory || species.category}`);
    doc.moveDown(0.5);

    const images = await resolveSpeciesImages(species, mediaBySlug[species.slug]);
    const top = doc.y;
    const count = Math.max(images.length, 1);
    const imageWidth = count === 1 ? 490 : count === 2 ? 238 : 156;
    const imageHeight = 118;
    const gap = count === 1 ? 0 : 10;

    let maxBottom = top;
    for (let i = 0; i < count; i += 1) {
      const x = 50 + i * (imageWidth + gap);
      const bottom = drawImageWithCaption(doc, images[i], x, top, imageWidth, imageHeight);
      if (bottom > maxBottom) maxBottom = bottom;
    }

    doc.y = maxBottom + 6;
    doc.x = 50;

    doc.font("Helvetica-Bold").fontSize(11).fillColor("#1f2937").text("Summary");
    doc.font("Helvetica").fontSize(10).fillColor("#374151").text(cleanText(species.summary, 520), { lineGap: 1, width: 510 });

    doc.moveDown(0.25);
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#1f2937").text("Description");
    doc.font("Helvetica").fontSize(10).fillColor("#374151").text(cleanText(species.description || species.summary, 560), {
      lineGap: 1,
      width: 510,
    });

    doc.moveDown(0.25);
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#1f2937").text("Habitat");
    doc.font("Helvetica").fontSize(10).fillColor("#374151").text(cleanText(species.habitat, 420), { lineGap: 1, width: 510 });

    doc.moveDown(0.25);
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#1f2937").text("Park Placement");
    doc.font("Helvetica").fontSize(10).fillColor("#374151").text(cleanText(species.parkLocation, 420), { lineGap: 1, width: 510 });

    doc.moveDown(0.25);
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#1f2937").text("Ecological Role");
    doc.font("Helvetica").fontSize(10).fillColor("#374151").text(cleanText(species.ecologicalRole, 420), { lineGap: 1, width: 510 });

    doc.moveDown(0.25);
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#1f2937").text("Field Note");
    doc.font("Helvetica").fontSize(10).fillColor("#374151").text(cleanText(species.funFact, 260), { lineGap: 1, width: 510 });
  }

  doc.end();
  await finishPromise;
}

async function run() {
  await ensureDir(OUTPUT_DIR);
  await ensureDir(CACHE_DIR);

  const allSpecies = await readJson(path.join(ROOT, "exports", "species.json"));
  const mediaBySlug = await loadInatMediaMap();

  for (const config of CATEGORY_CONFIG) {
    const selected = allSpecies
      .filter((item) => item.category === config.category)
      .filter((item) => item.scientificName && item.scientificName !== "N/A")
      .sort((a, b) => a.commonName.localeCompare(b.commonName))
      .slice(0, 12);

    if (selected.length < 10) {
      throw new Error(`Category ${config.category} has only ${selected.length} species. Need at least 10.`);
    }

    await generateCategoryPdf(config, selected, mediaBySlug);
    console.log(`Generated ${config.slug}-reference.pdf with ${selected.length} species.`);
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
