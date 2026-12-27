import { useEffect } from "react";

const SITE_NAME = "UNM Ricardo Morales Avilés";

interface PageMetaOptions {
  title: string;
  description: string;
  noIndex?: boolean;
}

const upsertMeta = (
  attribute: "name" | "property",
  key: string,
  content: string,
): void => {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
};

export function usePageMeta({
  title,
  description,
  noIndex = false,
}: PageMetaOptions): void {
  useEffect(() => {
    const fullTitle = title.includes(SITE_NAME)
      ? title
      : `${title} | ${SITE_NAME}`;
    document.title = fullTitle;
    upsertMeta("name", "description", description);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description);
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", description);

    const existingRobots = document.head.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (noIndex) {
      if (existingRobots) {
        existingRobots.setAttribute("content", "noindex, nofollow");
      } else {
        upsertMeta("name", "robots", "noindex, nofollow");
      }
    } else {
      existingRobots?.remove();
    }
  }, [title, description, noIndex]);
}

export default usePageMeta;
