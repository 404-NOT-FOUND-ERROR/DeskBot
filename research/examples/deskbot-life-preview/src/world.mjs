import preview from "deskbot-preview-content";

export const { regions, places, routes, bounds } = preview.world;
export const stories = preview.stories;
export const regionById = Object.fromEntries(regions.map(region => [region.id, region]));
