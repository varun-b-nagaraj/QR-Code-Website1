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
  { category: "Plants", slug: "plants", title: "Plants Reference" },
];

const CATEGORY_NOTES = {
  Birds: {
    categoryInfo:
      "Birds are one of the fastest ways to read ecosystem health in Central Texas parks because they respond quickly to drought, rainfall, water levels, vegetation change, and seasonal food pulses. The Austin-area landscape sits at a transition between Hill Country woodlands and prairie-influenced lowlands, so a single park can hold canopy songbirds, open-country flycatchers, creek-corridor nesters, and lake-edge waterbirds in close proximity. That habitat overlap is why bird diversity can feel high even on short walks, especially where trails connect shoreline, brush edge, and mature tree cover.\n\nBird communities here are strongly seasonal. Year-round residents such as cardinals, mockingbirds, titmice, and doves provide continuity, while migrants and winter visitors add turnover that changes what people see month to month. In practical terms, spring and fall migration often bring the broadest variety, summer highlights breeding behavior and nesting activity, and winter concentrates species around dependable food, shelter, and open water. Repeated visits to the same trail can therefore produce very different species lists across seasons, which makes birds ideal for long-term observation and school-based monitoring.\n\nEcologically, birds connect every major part of the park food web. Insect-eaters reduce pest pressure; seed and fruit eaters disperse native plants; woodpeckers create cavities used by other wildlife; raptors help regulate small mammals; and herons and other waterbirds link aquatic and terrestrial energy pathways. Because many species are visible and vocal, birds are also a practical stewardship gateway: people who learn where birds feed, nest, and rest tend to better understand why native vegetation structure, creekside buffers, and low-disturbance habitat zones are critical to maintaining biodiversity in urban and suburban park systems.",
  },
  Mammals: {
    categoryInfo:
      "Mammals in Central Texas parks represent a compressed cross-section of North American mammal diversity, from small rodents and bats to medium-sized carnivores and ungulates. As a region lying between arid western landscapes and humid eastern forests, Central Texas supports species characteristic of grasslands, woodlands, scrublands, and riparian zones. The parks' mix of habitats hosts a surprisingly diverse mammal community, most active at dusk and night when human activity is lower.\n\nMammals play critical roles in ecosystem function: small rodents and rabbits convert plants into biomass eaten by predators; bats consume vast quantities of insects and pollinate flowers; larger carnivores regulate rodent and ungulate populations; and seed-eating mammals like raccoons and squirrels disperse seeds across the landscape. Many park mammals are uncommon or unseen because they are nocturnal, wary, or naturally sparse. Signs—tracks, scat, burrows, browse marks, and trails—often provide better evidence of presence than direct observation.\n\nHabitat connectivity is essential for mammals, especially larger species that need multiple habitat patches to find food and mates. The creek corridor provides a \"green highway\" linking protected areas, allowing species movement and population interchange. Urban development and habitat fragmentation create challenges for mammal populations; parks serve as refugia where natural populations can persist. Observing mammal signs teaches visitors about animal behavior, habitat requirements, and how parks contribute to regional biodiversity.",
  },
  Amphibians: {
    categoryInfo:
      "Amphibians occupy a unique ecological niche as \"water-and-land\" animals—most begin life in water as aquatic larvae, then develop into terrestrial or semi-aquatic adults. This dual life history ties them intimately to water quality, hydration, and seasonal moisture patterns. In Central Texas, amphibians depend on reliable water sources: spring runs, seep areas, temporary rainwater pools, and the creek system itself. They are sensitive indicators of environmental health because their permeable skin absorbs water and any contaminants directly from their surroundings.\n\nThe parks' amphibian community includes frogs and toads (which breed explosively in spring and early summer, producing choruses of calls), salamanders (mostly nocturnal), and rarely, aquatic caecilians. Each species has specific habitat and breeding requirements: some breed in flood pools that dry by midsummer; others use year-round springs or permanent creek pools. Breeding is highly seasonal, with most activity concentrated in spring months after warming rains. The complex calls and songs during breeding season are one of the most distinctive wildlife experiences available to park visitors.\n\nAmphibians control insect populations (both as tadpoles eating algae and detritus, and as adults eating insects), serve as prey for birds and snakes, and function as indicators of ecosystem health. Concerns about global amphibian declines make it important to protect local populations through maintaining water quality, preserving diverse microhabitat (logs, leaf litter, vegetation), and minimizing pollution. Listening for frog calls in season is a direct way to assess amphibian community health.",
  },
  Fish: {
    categoryInfo:
      "Fish in Central Texas parks range from large predatory species like catfish and bass to small minnows and shiners, creating complex food webs both within the water and linking aquatic and terrestrial ecosystems. The park's lake and creek habitats host communities shaped by water temperature, dissolved oxygen, flow rate, cover availability, and food supply. Fish populations reflect watershed health: clear water with healthy vegetation and diverse habitat structure supports diverse fish communities, while polluted or simplified habitats support only tolerant species.\n\nCentral Texas fish communities face unique challenges: invasive species compete with and prey on native fish; periodic drought and flood cycles stress populations; and water quality degradation from runoff reduces habitat quality. Native species have evolved to handle the region's natural fluctuations in water level and temperature, but rapid environmental change can exceed their capacity. Understanding which fish are native versus invasive helps explain why ecosystems change over time and why habitat management matters.\n\nFish play crucial and often-underappreciated ecological roles: large fish are top predators regulating minnow populations; minnows eat invertebrates and drive nutrient cycling; invertebrate-eating fish control algae and mosquito larvae; and all fish—alive and dead—transfer energy between aquatic and terrestrial food webs (birds eat fish, fish eat insects and invertebrates). Observing fish behavior during different seasons—spawning aggregations in spring, deep-water refuge during summer heat—connects visible fish activity to ecological patterns. Healthy fish populations indicate a functioning aquatic ecosystem.",
  },
  Reptiles: {
    categoryInfo:
      "Reptiles in Central Texas parks represent an ancient lineage adapted to water (turtles, water snakes) and land (terrestrial snakes, lizards). Unlike amphibians, reptiles have waterproof skin and can survive in drier habitats, though many species still depend on water for breeding and drinking. The region's warm climate and habitat diversity support high reptile diversity, from large snakes and turtles to colorful lizards.\n\nReptiles fill important predatory and prey niches: snakes eat rodents (controlling pest populations), lizards eat insects, turtles connect aquatic and terrestrial ecosystems by moving between habitats, and small reptiles are key prey for birds and larger snakes. Basking behavior—sitting in sun to warm the body and aid digestion—makes reptiles visible during midday, though many are nocturnal or crepuscular (active at dawn/dusk) to avoid heat stress. Understanding thermoregulation (how cold-blooded animals control body temperature through behavior) helps explain why reptiles are active in spring and early summer but scarce during winter.\n\nMisidentification and fear lead many people to kill snakes, even harmless species. Learning to identify common species and understanding their roles builds appreciation and tolerance. Most reptiles are harmless to humans; venomous species are rare and avoid people. Reptile populations decline when habitat is degraded or fragmented because they depend on specific microhabitats: logs and rocks for basking, dense vegetation for shelter, and undisturbed soil for nesting. Parks provide critical refugia for reptile populations.",
  },
  Insects: {
    categoryInfo:
      "Insects are the most abundant and diverse animals on Earth, constituting roughly 80% of all animal species. In Central Texas parks, insects are equally dominant but often invisible to casual observation, despite being the foundation of most food webs. Every other animal discussed here—from fish to birds to mammals—depends fundamentally on insects for food, either directly (by eating insects) or indirectly (by eating species that eat insects). Without insects, the park ecosystem would collapse.\n\nInsect diversity reflects landscape complexity. Highly simplified habitats (mowed turf, concrete, monoculture plantings) support few insect species, primarily pest species like aphids. Diverse native plantings with varied structure—flowers blooming year-round, host plants for caterpillars, leaf litter and dead wood for decomposers—support hundreds or thousands of insect species. Different insects fill different roles: herbivores eat plants and become food; predatory insects like dragonflies and ground beetles eat other insects; and pollinating insects (bees, butterflies, flies, beetles) enable plant reproduction and directly benefit human food systems.\n\nInsect populations fluctuate seasonally and year-to-year based on temperature, rainfall, host plant availability, and predator pressure. Spring and fall spike with activity as temperatures warm and plants flower. Butterflies and dragonflies are charismatic focal species that capture visitor interest and indicate habitat quality (diverse butterfly assemblages require diverse native plants; dragonflies require clean water). Learning to observe insects teaches fundamental ecological concepts: life cycles, food chains, competition, predation, and ecological succession. Protecting insect diversity—by maintaining native plantings, minimizing pesticide use, and preserving dead wood and leaf litter—protects everything else.",
  },
  Plants: {
    categoryInfo:
      "Plants are the foundation of terrestrial ecosystems in Central Texas parks—they capture solar energy through photosynthesis and convert it into living biomass that fuels every food web on land. The parks' plant communities reflect a blend of native oak-juniper woodlands, riparian forests along creek corridors, prairie grasslands, and transitional shrublands, creating exceptional plant diversity adapted to limestone soils, variable moisture, and periodic disturbance.\n\nPlant diversity drives everything else: insects feed on plant tissues and use plants as breeding habitat; birds nest in trees and shrubs, eat fruits and seeds, and hunt insects that depend on plants; mammals browse foliage and consume seeds; and decomposers break down dead plant material, recycling nutrients back to living plants. Different plants flower at different seasons, providing continuous food resources for pollinators and frugivores. Trees provide structure—shade, wind protection, nesting sites—while groundcover plants and understory shrubs create the layered habitat complexity that supports maximum biodiversity.\n\nNative plant communities evolved over millennia in response to local moisture, soils, and disturbance patterns. They provide ecosystem services far beyond their intrinsic beauty: tree canopies reduce cooling costs, root systems stabilize soils and filter water, plants sequester carbon, and native plantings support pest-controlling insects that reduce agricultural losses. Learning to recognize local plants—especially native species—teaches visitors how to make habitat-supporting choices in their own yards and neighborhoods. Well-maintained parks showcase native landscaping, demonstrating how to create beautiful, low-maintenance, high-biodiversity outdoor spaces.",
  },
};

function cleanText(value) {
  if (!value) return "-";
  return value.replace(/\s+/g, " ").trim();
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
  const startX = 40;
  const contentWidth = 532;
  const widths = [160, 175, 110, 65];
  const headers = ["Species", "Scientific Name", "Native Status", "Page"];
  const rowHeight = 22;

  let y = doc.y + 8;

  // Header row
  doc.fillColor("#1f5f2f");
  doc.rect(startX, y, contentWidth, rowHeight).fill();
  doc.fillColor("white").font("Helvetica-Bold").fontSize(9);

  let x = startX;
  headers.forEach((header, index) => {
    doc.text(header, x + 6, y + 6, { width: widths[index] - 12, ellipsis: true });
    x += widths[index];
  });

  y += rowHeight;

  speciesList.forEach((item, index) => {
    // Alternating row colors with better contrast
    doc.fillColor(index % 2 === 0 ? "#f5faf5" : "#e8f2e8");
    doc.rect(startX, y, contentWidth, rowHeight).fill();

    const values = [
      item.commonName,
      item.scientificName,
      item.nativeStatusRaw || item.nativeStatus,
      String(index + 2),
    ];

    doc.fillColor("#1f2937").font("Helvetica").fontSize(8);
    x = startX;
    values.forEach((value, cellIndex) => {
      const destination = `${config.slug}-${item.slug}`;
      const options = {
        width: widths[cellIndex] - 12,
        ellipsis: true,
      };
      if (cellIndex === 0 || cellIndex === 3) {
        options.goTo = destination;
      }
      doc.text(value, x + 6, y + 6, options);
      x += widths[cellIndex];
    });

    y += rowHeight;
  });

  doc.moveDown(1.2);
}

function drawImageWithCaption(doc, image, x, y, width, height) {
  // Border for image container
  doc.rect(x, y, width, height).lineWidth(1).strokeColor("#2f6f3e").stroke();

  if (!image) {
    doc.font("Helvetica").fontSize(8).fillColor("#6b7280").text("Image unavailable", x + 10, y + height / 2 - 4);
    return y + height + 12;
  }

  try {
    doc.image(image.path, x + 1, y + 1, {
      fit: [width - 2, height - 2],
      align: "center",
      valign: "center",
    });
  } catch {
    doc.font("Helvetica").fontSize(8).fillColor("#6b7280").text("Image error", x + 10, y + height / 2 - 4);
  }

  // Caption - very compact
  const captionHeight = 12;
  doc.rect(x, y + height + 1, width, captionHeight).fillColor("#f5faf5").fill();
  
  const caption = `${image.attribution}${image.license ? ` | ${image.license}` : ""}`;
  doc.font("Helvetica").fontSize(6).fillColor("#4b5563").text(caption, x + 2, y + height + 2, {
    width: width - 4,
    ellipsis: true,
  });

  return y + height + captionHeight + 4;
}

async function generateCategoryPdf(config, speciesList, mediaBySlug) {
  const outputPath = path.join(OUTPUT_DIR, `${config.slug}-reference.pdf`);

  const doc = new PDFDocument({ autoFirstPage: false, margin: 40 });
  const stream = (await fs.open(outputPath, "w")).createWriteStream();

  const finishPromise = new Promise((resolve, reject) => {
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  doc.pipe(stream);

  // Title page with category overview
  doc.addPage({ size: "LETTER", margin: 40 });
  doc.font("Helvetica-Bold").fontSize(26).fillColor("#1f5f2f").text(config.title, { align: "left" });
  doc.moveDown(0.2);
  doc.rect(40, doc.y, 532, 2.5).fillColor("#2f6f3e").fill();
  doc.moveDown(0.3);
  doc.font("Helvetica-Bold").fontSize(12).fillColor("#1f2937").text(`Understanding ${config.category}`);
  doc.moveDown(0.2);
  doc.font("Helvetica").fontSize(9).fillColor("#374151").text(CATEGORY_NOTES[config.category].categoryInfo, {
    width: 532,
    lineGap: 2.2,
    align: "left",
  });
  doc.moveDown(0.6);

  drawSummaryTable(doc, config, speciesList);

  for (const species of speciesList) {
    doc.addPage({ size: "LETTER", margin: 35 });
    doc.addNamedDestination(`${config.slug}-${species.slug}`);

    const contentWidth = 545;
    const contentX = 35;

    // Species header - compact
    doc.font("Helvetica-Bold").fontSize(20).fillColor("#1f5f2f").text(species.commonName, { width: contentWidth });
    doc.moveDown(0.05);
    doc.rect(contentX, doc.y, contentWidth, 2).fillColor("#2f6f3e").fill();
    doc.moveDown(0.15);
    
    // Scientific name and metadata - more compact
    doc.font("Helvetica-Oblique").fontSize(11).fillColor("#4b5563").text(species.scientificName);
    doc.moveDown(0.12);
    doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#2f6f3e").text("STATUS:");
    doc.font("Helvetica").fontSize(8.5).fillColor("#1f2937").text(`${species.nativeStatusRaw || species.nativeStatus} • ${species.subcategory || species.category}`);
    doc.moveDown(0.2);

    // Optimized image layout - 3 images side-by-side, smaller height
    const images = await resolveSpeciesImages(species, mediaBySlug[species.slug]);
    const imageTop = doc.y;
    const imageCount = Math.min(images.length, 3);
    const imgWidth = (contentWidth - 10) / imageCount;
    const imgHeight = 100;
    const imgGap = 5;

    let maxImgBottom = imageTop;
    for (let i = 0; i < imageCount; i += 1) {
      const imgX = contentX + i * (imgWidth + imgGap);
      const imgBottom = drawImageWithCaption(doc, images[i], imgX, imageTop, imgWidth, imgHeight);
      if (imgBottom > maxImgBottom) maxImgBottom = imgBottom;
    }

    doc.y = maxImgBottom + 5;
    doc.x = contentX;

    // Compact sections - reduced spacing
    const sectionSpacing = 0.18;
    const titleSize = 10;

    // Summary section
    if (species.summary) {
      doc.font("Helvetica-Bold").fontSize(titleSize).fillColor("#1f5f2f").text("OVERVIEW", { width: contentWidth });
      doc.moveDown(0.1);
      doc.font("Helvetica").fontSize(8.5).fillColor("#374151").text(cleanText(species.summary), { lineGap: 1.8, width: contentWidth });
      doc.moveDown(sectionSpacing);
    }

    // Description section
    if (species.description) {
      doc.font("Helvetica-Bold").fontSize(titleSize).fillColor("#1f5f2f").text("DESCRIPTION", { width: contentWidth });
      doc.moveDown(0.1);
      doc.font("Helvetica").fontSize(8.5).fillColor("#374151").text(cleanText(species.description || species.summary), {
        lineGap: 1.8,
        width: contentWidth,
      });
      doc.moveDown(sectionSpacing);
    }

    // Habitat section
    if (species.habitat) {
      doc.font("Helvetica-Bold").fontSize(titleSize).fillColor("#1f5f2f").text("HABITAT", { width: contentWidth });
      doc.moveDown(0.1);
      doc.font("Helvetica").fontSize(8.5).fillColor("#374151").text(cleanText(species.habitat), { lineGap: 1.8, width: contentWidth });
      doc.moveDown(sectionSpacing);
    }

    // Park location - more compact
    if (species.parkLocation) {
      doc.font("Helvetica-Bold").fontSize(titleSize).fillColor("#1f5f2f").text("WHERE IN PARK", { width: contentWidth });
      doc.moveDown(0.1);
      doc.font("Helvetica").fontSize(8.5).fillColor("#374151").text(cleanText(species.parkLocation), { lineGap: 1.8, width: contentWidth });
      doc.moveDown(sectionSpacing);
    }

    // Ecological role
    if (species.ecologicalRole) {
      doc.font("Helvetica-Bold").fontSize(titleSize).fillColor("#1f5f2f").text("ECOLOGY", { width: contentWidth });
      doc.moveDown(0.1);
      doc.font("Helvetica").fontSize(8.5).fillColor("#374151").text(cleanText(species.ecologicalRole), { lineGap: 1.8, width: contentWidth });
      doc.moveDown(sectionSpacing);
    }

    // Fun fact/field note - compact style
    if (species.funFact) {
      doc.rect(contentX, doc.y, contentWidth, 0.8).fillColor("#e8f2e8").fill();
      doc.moveDown(0.2);
      doc.font("Helvetica-Bold").fontSize(9).fillColor("#1f5f2f").text("Field Note:", { width: contentWidth });
      doc.font("Helvetica").fontSize(8.5).fillColor("#2d5a3d").text(cleanText(species.funFact), { lineGap: 1.6, width: contentWidth });
    }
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
      console.warn(`⚠️  Category ${config.category} has only ${selected.length} species (need 10-12). Skipping.`);
      continue;
    }

    console.log(`📄 Generating ${config.slug}-reference.pdf with ${selected.length} species...`);
    
    await generateCategoryPdf(config, selected, mediaBySlug);
    console.log(`✓ Generated ${config.slug}-reference.pdf with ${selected.length} species.`);
  }
  
  console.log("\n✅ All PDFs generated successfully!");
}

run().catch((error) => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});
