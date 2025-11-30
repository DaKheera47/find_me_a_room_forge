import { createCheerioRouter } from "crawlee";

export const router = createCheerioRouter();

router.addDefaultHandler(async ({ enqueueLinks, log }) => {
  log.info(`enqueueing new URLs`);

  await enqueueLinks({
    globs: ["**/undergraduate/courses/**"],
    label: "single-course",
  });
});

router.addHandler("single-course", async ({ request, $, log, pushData }) => {
  const title = $("title").text().trim();
  log.info(`${title}`, { url: request.loadedUrl });

  const years: any[] = [];

  $(".tabbed-menu__list-item").each((_, listItem) => {
    const $listItem = $(listItem);

    const yearLabel = $listItem
      .find(".tabbed-menu-button__text")
      .first()
      .text()
      .trim(); // e.g. "Year 1", "Year 2", ...

    const $button = $listItem.find(".tabbed-menu-button").first();
    const panelId = $button.attr("aria-controls");
    if (!panelId) return;

    const $panel = $(`#${panelId}`);
    const sections: any[] = [];

    $panel.find(".modules__section").each((_, sectionEl) => {
      const $section = $(sectionEl);

      const headingText = $section
        .find(".composer-item-heading__title")
        .first()
        .text()
        .trim(); // "Compulsory modules" / "Optional modules" etc.

      const type = /optional/i.test(headingText)
        ? "optional"
        : /compulsory/i.test(headingText)
        ? "compulsory"
        : "other";

      const modules: any[] = [];

      $section.find(".accordion__items .accordion-item").each((_, moduleEl) => {
        const $module = $(moduleEl);

        const name = $module
          .find(".accordion-item__title")
          .first()
          .text()
          .trim();

        // Description: collapse internal whitespace
        const description = $module
          .find(".modules__module-description")
          .text()
          .replace(/\s+/g, " ")
          .trim();

        const code = $module
          .find(".modules__module-detail-value")
          .first()
          .text()
          .trim();

        if (!name) return; // defensive: skip weird empty items

        modules.push({
          name,
          code,
          description,
        });
      });

      if (modules.length > 0) {
        sections.push({
          type, // "compulsory" | "optional" | "other"
          modules,
        });
      }
    });

    if (sections.length > 0) {
      years.push({
        label: yearLabel, // e.g. "Year 2"
        sections,
      });
    }
  });

  await pushData({
    url: request.loadedUrl,
    title,
    years,
  });
});
