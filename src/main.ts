// For more information, see https://crawlee.dev/
import { CheerioCrawler } from "crawlee";
import { load } from "cheerio";

import { router } from "./routes.js";
import { readFile } from "node:fs";

const startUrls: { url: string; label: string }[] = [];
// load undergrad-a-z page
readFile("static/undergrad-a-z.html", "utf-8", (err, data) => {
  if (err) {
    console.error("Error reading file:", err);
    return;
  }

  const $ = load(data); // Load the HTML content into Cheerio
  // all elements with class course-list-simple__link somewhere in it
  $(".course-list-simple__link").each((_, element) => {
    const href = $(element).attr("href");
    if (href) {
      startUrls.push({
        url: `https://www.lancashire.ac.uk${href}`,
        label: "single-course",
      });
    }
  });

  console.log("Start URLs:", startUrls);
});

const crawler = new CheerioCrawler({
  requestHandler: router,
  // Comment this option to scrape the full website.
  maxRequestsPerCrawl: 1000000000,
});

await crawler.run(startUrls);
