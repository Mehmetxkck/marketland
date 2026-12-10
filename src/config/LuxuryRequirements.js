export const LuxuryRequirements = {
    fruit: 100,
    books: 0,
    shelf: 0,
    frozen: 0,
    household: 0,
    musicMovies: 0,
    toys: 0,
    beauty: 0,
    apparels: 0,
    garden: 0,
    kitchenAppliances: 0,
    sports: 0,
    homeImprovement: 0,
    kitchenware: 0,
    shoes: 0,
    electronics: 0,
    accessories: 0,
    homeAppliances: 0,
    musicalInstruments: 0,
    fitness: 0,
    homeEntertainment: 0,
    computer: 0,
    furniture: 0,
    whiteGoods: 0,
    auto: 0,
    antiques: 0,
    homeLuxury: 0,
    watercrafts: 0,
    exoticItems: 0,
    robots: 0
};

export function getRequiredLuxury(type) {
    return LuxuryRequirements[type] ?? 0;
}

export function isLuxuryLocked(scene, item) {
    const required = getRequiredLuxury(item.type);

    if (required <= 0) return false;

    const current =
        scene.luxurySystem?.getPoints() ?? 0;

    return current < required;
}
