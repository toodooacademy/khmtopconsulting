/**
 * Front-page copy lives in src/content/site.json so the admin can edit it.
 */
import site from "../content/site.json";

export const studio = {
  ...site.brand,
  services: site.services,
  featured: site.featured,
};

export const siteContent = site;
