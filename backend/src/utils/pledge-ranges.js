/**
 * Pledge tiers — single source of truth for validation + storage.
 *
 * 7 client-approved tiers (Home Page & Make Investment Page):
 * 1. $10 - $200
 * 2. $220 - $500
 * 3. $520 - $1,000
 * 4. $1,020 - $1,500
 * 5. $1,520 - $3,000
 * 6. $3,020 - $5,000
 * 7. Custom amount
 */
export const PLEDGE_RANGES = [
    { tier: 1, label: "$10 - $200", min: 10, max: 200, defaultAmount: 100 },
    { tier: 2, label: "$220 - $500", min: 220, max: 500, defaultAmount: 350 },
    { tier: 3, label: "$520 - $1,000", min: 520, max: 1000, defaultAmount: 750 },
    { tier: 4, label: "$1,020 - $1,500", min: 1020, max: 1500, defaultAmount: 1250 },
    { tier: 5, label: "$1,520 - $3,000", min: 1520, max: 3000, defaultAmount: 2000 },
    { tier: 6, label: "$3,020 - $5,000", min: 3020, max: 5000, defaultAmount: 4000 },
    { tier: 7, label: "Custom amount", min: 10, max: 999999999, defaultAmount: 5500, isCustom: true }
];

// Legacy labels preserved for backward compatibility
const LEGACY_RANGES = [
    { label: "$100–$200", min: 100, max: 200, defaultAmount: 150 },
    { label: "$300–$500", min: 300, max: 500, defaultAmount: 400 },
    { label: "$600–$800", min: 600, max: 800, defaultAmount: 700 },
    { label: "$900–$1,000", min: 900, max: 1000, defaultAmount: 950 },
    { label: "$1,100–$1,500", min: 1100, max: 1500, defaultAmount: 1300 },
    { label: "$1,600–$2,000", min: 1600, max: 2000, defaultAmount: 1800 },
    { label: "$2,100–$2,500", min: 2100, max: 2500, defaultAmount: 2300 },
    { label: "$2,600–$3,000", min: 2600, max: 3000, defaultAmount: 2800 },
    { label: "$3,100–$5,000", min: 3100, max: 5000, defaultAmount: 4000 },
    { label: "$5,100 or more", min: 5100, max: 999999999, defaultAmount: 5100 }
];

const normalizeLabel = (s) => String(s || "").replace(/[–—]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();

export const findPledgeRangeByLabel = (label, customAmount = null) => {
    const norm = normalizeLabel(label);
    const found =
        PLEDGE_RANGES.find((r) => normalizeLabel(r.label) === norm) ||
        LEGACY_RANGES.find((r) => normalizeLabel(r.label) === norm) ||
        null;

    if (!found) return null;

    if (found.isCustom && customAmount && Number(customAmount) >= 10) {
        const amt = Number(customAmount);
        return {
            ...found,
            label: `Custom amount ($${amt.toLocaleString("en-US")})`,
            min: amt,
            max: amt,
            defaultAmount: amt
        };
    }

    return found;
};
