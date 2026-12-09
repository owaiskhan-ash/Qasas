import { NextResponse } from "next/server";
import {
  allChapters,
  categories,
  longerVersions,
  readyStories,
  stories,
} from "@/data/stories";
import { allLongerChapters } from "@/data/longChapters";

export async function GET() {
  const totalScenes = allChapters.reduce((n, c) => n + c.scenes.length, 0);
  const totalCitations = allChapters.reduce(
    (n, c) => n + c.scenes.reduce((m, s) => m + s.refs.length, 0),
    0
  );

  return NextResponse.json({
    ok: true,
    stats: {
      readySeasons: readyStories.length,
      totalSeasons: stories.length,
      chapters: allChapters.length,
      scenes: totalScenes,
      citations: totalCitations,
      longFormChapters: allLongerChapters.length,
    },
    categories,
    seasons: stories.map((s) => ({
      id: s.id,
      title: s.title,
      prophet: s.prophet,
      arabic: s.arabic,
      status: s.status,
      blurb: s.blurb,
      cover: s.cover,
      chapterCount: s.chapters.length,
    })),
    longerVersions,
  });
}
