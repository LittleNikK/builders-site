"use client";

/**
 * Demo / walkthrough videos shown in the dashboard.
 *
 * Set the URLs through env vars (YouTube, Vimeo, Loom or a direct .mp4):
 *   NEXT_PUBLIC_DEMO_VIDEO_HOME      – "how submissions & everything works"
 *   NEXT_PUBLIC_DEMO_VIDEO_LEVEL_1 … NEXT_PUBLIC_DEMO_VIDEO_LEVEL_7
 * A level definition from /api/levels may also carry `demoVideoUrl`,
 * which wins over the env value.
 */
export const DEMO_VIDEOS = {
  home: process.env.NEXT_PUBLIC_DEMO_VIDEO_HOME || "",
  levels: {
    1: process.env.NEXT_PUBLIC_DEMO_VIDEO_LEVEL_1 || "",
    2: process.env.NEXT_PUBLIC_DEMO_VIDEO_LEVEL_2 || "",
    3: process.env.NEXT_PUBLIC_DEMO_VIDEO_LEVEL_3 || "",
    4: process.env.NEXT_PUBLIC_DEMO_VIDEO_LEVEL_4 || "",
    5: process.env.NEXT_PUBLIC_DEMO_VIDEO_LEVEL_5 || "",
    6: process.env.NEXT_PUBLIC_DEMO_VIDEO_LEVEL_6 || "",
    7: process.env.NEXT_PUBLIC_DEMO_VIDEO_LEVEL_7 || "",
  },
};

function toEmbed(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (/\.(mp4|webm|ogg)$/i.test(u.pathname))
      return { kind: "file", src: url };
    if (host === "youtu.be")
      return {
        kind: "frame",
        src: `https://www.youtube.com/embed${u.pathname}`,
      };
    if (host.endsWith("youtube.com")) {
      const id = u.searchParams.get("v") || u.pathname.split("/").pop();
      return { kind: "frame", src: `https://www.youtube.com/embed/${id}` };
    }
    if (host === "vimeo.com")
      return {
        kind: "frame",
        src: `https://player.vimeo.com/video${u.pathname}`,
      };
    if (host.endsWith("loom.com"))
      return { kind: "frame", src: url.replace("/share/", "/embed/") };
    return { kind: "frame", src: url };
  } catch {
    return null;
  }
}

export function DemoVideo({ url, eyebrow = "Demo video", title, description }) {
  const embed = toEmbed(url);
  return (
    <section className="bg-surface mb-6 rounded-[12px] border border-[var(--color-border,#e5e5e5)] p-6">
      <span className="db-eyebrow">{eyebrow}</span>
      <h2 className="text-primary mt-1 text-lg font-semibold">{title}</h2>
      {description && <p className="text-muted mt-1 text-sm">{description}</p>}
      <div className="mt-4 aspect-video w-full overflow-hidden rounded-[10px] bg-black/5">
        {embed?.kind === "file" && (
          <video
            src={embed.src}
            controls
            preload="metadata"
            className="h-full w-full"
          />
        )}
        {embed?.kind === "frame" && (
          <iframe
            src={embed.src}
            title={title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
          />
        )}
        {!embed && (
          <div className="text-muted flex h-full w-full items-center justify-center text-sm">
            Video coming soon
          </div>
        )}
      </div>
    </section>
  );
}
