import { describe, expect, it } from "vitest";
import { CMS_IMAGE_PREFIX, toCollegeEvents } from "@/features/events/events";

const base = {
  slug: "a",
  heading: "CampusVerse",
  subHeading: "CampusVerse at A College",
  eventDate: "2025-12-01T00:00:00.000Z",
  eventTimeSet: false,
  cardImage: `${CMS_IMAGE_PREFIX}a.jpg`,
  media: [{ type: "image", url: `${CMS_IMAGE_PREFIX}a.jpg` }],
};

describe("toCollegeEvents", () => {
  it("maps, sorts newest first and de-duplicates the cover photo", () => {
    const events = toCollegeEvents([
      base,
      { ...base, slug: "b", eventDate: "2026-08-12T00:00:00.000Z" },
    ]);
    expect(events.map((e) => e.slug)).toEqual(["b", "a"]);
    expect(events.map((e) => e.dateLabel)).toEqual(["12 Aug 2026", "Dec 2025"]);
    expect(events[1]?.photos).toEqual([`${CMS_IMAGE_PREFIX}a.jpg`]);
  });

  it("drops unusable records, foreign images and non-https links", () => {
    const events = toCollegeEvents({
      data: [
        {
          ...base,
          cardImage: "https://elsewhere.test/x.jpg",
          media: [],
          ctaLink: "javascript:alert(1)",
        },
        { heading: "No slug" },
        null,
      ],
    });
    expect(events).toHaveLength(1);
    expect(events[0]?.cover).toBeNull();
    expect(events[0]?.link).toBeNull();
  });
});
