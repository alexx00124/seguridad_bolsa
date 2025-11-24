import cheerio from "cheerio";
import fetchPage from "../utils/fetchPage.js";

export default async function scrapeLinks(query, sourceURL, limit) {
  const searchURL = `${sourceURL}?q=${encodeURIComponent(query)}`;
  const html = await fetchPage(searchURL);
  if (!html) return [];

  const $ = cheerio.load(html);
  const links = [];

  $("a.job-link").each((i, el) => {
    if (i >= limit) return false;
    const href = $(el).attr("href");
    if (href) links.push(new URL(href, sourceURL).href);
  });

  return links;
}
