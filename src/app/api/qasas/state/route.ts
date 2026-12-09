import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  keptVerses,
  playbackQueue,
  readerProgress,
  readerSettings,
  savedMoments,
} from "@/db/schema";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: false, error: "Persistence is not configured" }, { status: 503 });
  }

  try {
    const [progressRows, keptRows, momentRows, queueRows, settingsRows] =
      await Promise.all([
        db.select().from(readerProgress),
        db.select().from(keptVerses).orderBy(desc(keptVerses.at)),
        db.select().from(savedMoments).orderBy(desc(savedMoments.at)),
        db.select().from(playbackQueue).orderBy(asc(playbackQueue.position)),
        db
          .select()
          .from(readerSettings)
          .where(eq(readerSettings.id, "default")),
      ]);

    const progress: Record<
      string,
      { scene: number; at: number; done?: boolean; elapsed?: number }
    > = {};
    for (const row of progressRows) {
      progress[row.chapterId] = {
        scene: row.scene,
        at: row.at,
        done: row.done,
        ...(typeof row.elapsed === "number" ? { elapsed: row.elapsed } : {}),
      };
    }

    const kept = keptRows.map((r) => ({
      loc: r.loc,
      chapterId: r.chapterId,
      at: r.at,
    }));

    const moments = momentRows.map((r) => ({
      chapterId: r.chapterId,
      scene: r.scene,
      at: r.at,
    }));

    const queue = queueRows.map((r) => r.chapterId);

    const setting = settingsRows[0];
    let prefs: Record<string, unknown> | null = null;
    if (setting?.prefsJson) {
      try {
        prefs = JSON.parse(setting.prefsJson);
      } catch {
        prefs = null;
      }
    }

    return NextResponse.json({
      ok: true,
      progress,
      kept,
      moments,
      queue,
      lang: setting?.lang ?? null,
      prefs,
    });
  } catch (error) {
    console.error("GET /api/qasas/state error:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to load state" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: false, error: "Persistence is not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();

    // 1. Progress update (either single chapter or full map)
    if (body.progressItem && typeof body.progressItem.chapterId === "string") {
      const { chapterId, scene, done, elapsed, at } = body.progressItem;
      await db
        .insert(readerProgress)
        .values({
          chapterId,
          scene: Number(scene) || 0,
          done: Boolean(done),
          elapsed: typeof elapsed === "number" ? elapsed : null,
          at: Number(at) || Date.now(),
        })
        .onConflictDoUpdate({
          target: readerProgress.chapterId,
          set: {
            scene: Number(scene) || 0,
            done: Boolean(done),
            elapsed: typeof elapsed === "number" ? elapsed : null,
            at: Number(at) || Date.now(),
          },
        });
    }

    // 2. Kept verses list sync
    if (Array.isArray(body.kept)) {
      await db.delete(keptVerses);
      if (body.kept.length > 0) {
        await db
          .insert(keptVerses)
          .values(
            body.kept.map(
              (k: { loc: string; chapterId: string; at?: number }) => ({
                loc: String(k.loc),
                chapterId: String(k.chapterId),
                at: Number(k.at) || Date.now(),
              })
            )
          )
          .onConflictDoNothing();
      }
    }

    // 3. Saved moments sync
    if (Array.isArray(body.moments)) {
      await db.delete(savedMoments);
      if (body.moments.length > 0) {
        await db
          .insert(savedMoments)
          .values(
            body.moments.map(
              (m: { chapterId: string; scene: number; at?: number }) => ({
                id: `${m.chapterId}:${m.scene}`,
                chapterId: String(m.chapterId),
                scene: Number(m.scene) || 0,
                at: Number(m.at) || Date.now(),
              })
            )
          )
          .onConflictDoNothing();
      }
    }

    // 4. Playback queue sync
    if (Array.isArray(body.queue)) {
      await db.delete(playbackQueue);
      if (body.queue.length > 0) {
        await db
          .insert(playbackQueue)
          .values(
            body.queue.map((chapterId: string, idx: number) => ({
              chapterId: String(chapterId),
              position: idx,
              at: Date.now(),
            }))
          )
          .onConflictDoNothing();
      }
    }

    // 5. Language or preferences sync
    if (typeof body.lang === "string" || (body.prefs && typeof body.prefs === "object")) {
      const existing = await db
        .select()
        .from(readerSettings)
        .where(eq(readerSettings.id, "default"));
      const currentLang = existing[0]?.lang ?? "en";
      const currentPrefs = existing[0]?.prefsJson ?? "{}";

      const nextLang = typeof body.lang === "string" ? body.lang : currentLang;
      const nextPrefs =
        body.prefs && typeof body.prefs === "object"
          ? JSON.stringify(body.prefs)
          : currentPrefs;

      await db
        .insert(readerSettings)
        .values({
          id: "default",
          lang: nextLang,
          prefsJson: nextPrefs,
          updatedAt: Date.now(),
        })
        .onConflictDoUpdate({
          target: readerSettings.id,
          set: {
            lang: nextLang,
            prefsJson: nextPrefs,
            updatedAt: Date.now(),
          },
        });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/qasas/state error:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to persist state" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: false, error: "Persistence is not configured" }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const target = searchParams.get("target") ?? "all";

    if (target === "progress" || target === "all") {
      await db.delete(readerProgress);
    }
    if (target === "kept" || target === "all") {
      await db.delete(keptVerses);
    }
    if (target === "moments" || target === "all") {
      await db.delete(savedMoments);
    }
    if (target === "queue" || target === "all") {
      await db.delete(playbackQueue);
    }

    return NextResponse.json({ ok: true, cleared: target });
  } catch (error) {
    console.error("DELETE /api/qasas/state error:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to clear state" },
      { status: 500 }
    );
  }
}
