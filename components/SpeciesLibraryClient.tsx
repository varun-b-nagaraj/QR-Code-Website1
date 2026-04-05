import Link from "next/link";
import { species } from "@/data/species";

const categoryRows = [
  {
    category: "Birds",
    pdfPath: "/research-pdfs/birds-reference.pdf",
    habitats: "Canopy edges, riparian corridors, open lawns, pond margins",
    ecologyFocus: "Seed dispersal, insect control, scavenging, migration stopovers",
    sampleSpecies: "Northern Cardinal, Great Blue Heron, Black Vulture",
  },
  {
    category: "Mammals",
    pdfPath: "/research-pdfs/mammals-reference.pdf",
    habitats: "Woodland edge, brush corridors, creek crossings, night foraging routes",
    ecologyFocus: "Predator-prey balance, carrion cleanup, seed movement, browsing pressure",
    sampleSpecies: "White-tailed Deer, Coyote, Bobcat",
  },
  {
    category: "Amphibians",
    pdfPath: "/research-pdfs/amphibians-reference.pdf",
    habitats: "Spring runs, shallow pond margins, storm pools, wet creek substrates",
    ecologyFocus: "Water-quality bioindicators, insect predation, aquatic food-web links",
    sampleSpecies: "American Bullfrog, Gulf Coast Toad, Barton Springs Salamander",
  },
  {
    category: "Fish",
    pdfPath: "/research-pdfs/fish-reference.pdf",
    habitats: "Pools, riffle transitions, lake edges, submerged structure and cover",
    ecologyFocus: "Predator control, nutrient cycling, angling ecology, invasive competition",
    sampleSpecies: "Largemouth Bass, Bluegill Sunfish, Channel Catfish",
  },
  {
    category: "Reptiles",
    pdfPath: "/research-pdfs/reptiles-reference.pdf",
    habitats: "Basking logs, rocky banks, warm shallows, upland nesting soils",
    ecologyFocus: "Aquatic scavenging, grazing, mesopredator pressure, shoreline linkage",
    sampleSpecies: "Red-eared Slider, Texas Cooter, Common Snapping Turtle",
  },
  {
    category: "Insects",
    pdfPath: "/research-pdfs/insects-reference.pdf",
    habitats: "Flowering meadows, brush edges, host-plant patches, creekside vegetation",
    ecologyFocus: "Pollination, decomposition, pest control, host-plant specialization",
    sampleSpecies: "Monarch Butterfly, Gulf Fritillary, Pipevine Swallowtail",
  },
] as const;

export function SpeciesLibraryClient() {
  const speciesCounts = species.reduce<Record<string, number>>((acc, item) => {
    if (item.scientificName === "N/A") return acc;
    acc[item.category] = (acc[item.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <section className="space-y-6 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <header>
        <h1 className="text-3xl font-semibold text-county-green">Species Master Table</h1>
        <p className="mt-2 text-county-text-secondary">
          One table with only animal categories. Each category opens a dedicated PDF with 10-12 species and photo attribution.
        </p>
      </header>

      <div className="overflow-hidden rounded-xl border border-county-panel">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="bg-county-dark-green text-white">
            <tr>
              <th className="px-3 py-3 font-semibold">Category</th>
              <th className="px-3 py-3 font-semibold">Species In Library</th>
              <th className="px-3 py-3 font-semibold">Typical Park Habitats</th>
              <th className="px-3 py-3 font-semibold">Ecology Focus</th>
              <th className="px-3 py-3 font-semibold">Example Species</th>
              <th className="px-3 py-3 font-semibold">PDF Profiles</th>
            </tr>
          </thead>
          <tbody>
            {categoryRows.map((item, index) => {
              return (
                <tr key={item.category} className={index % 2 === 0 ? "bg-[#eef4ed]" : "bg-[#dfeadf]"}>
                  <td className="px-3 py-2 align-top font-semibold">{item.category}</td>
                  <td className="px-3 py-2 align-top">{speciesCounts[item.category] ?? 0}</td>
                  <td className="px-3 py-2 align-top">{item.habitats}</td>
                  <td className="px-3 py-2 align-top">{item.ecologyFocus}</td>
                  <td className="px-3 py-2 align-top">{item.sampleSpecies}</td>
                  <td className="px-3 py-2 align-top">
                    <Link href={item.pdfPath} target="_blank" className="font-semibold text-county-blue underline-offset-2 hover:underline">
                      Open PDF (12 species)
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
