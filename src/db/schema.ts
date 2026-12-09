import {
  pgTable,
  text,
  integer,
  boolean,
  doublePrecision,
  bigint,
} from "drizzle-orm/pg-core";

export const readerProgress = pgTable("reader_progress", {
  chapterId: text("chapter_id").primaryKey(),
  scene: integer("scene").notNull().default(0),
  elapsed: doublePrecision("elapsed"),
  done: boolean("done").notNull().default(false),
  at: bigint("at", { mode: "number" }).notNull(),
});

export const keptVerses = pgTable("kept_verses", {
  loc: text("loc").primaryKey(),
  chapterId: text("chapter_id").notNull(),
  at: bigint("at", { mode: "number" }).notNull(),
});

export const savedMoments = pgTable("saved_moments", {
  id: text("id").primaryKey(), // `${chapterId}:${scene}`
  chapterId: text("chapter_id").notNull(),
  scene: integer("scene").notNull(),
  at: bigint("at", { mode: "number" }).notNull(),
});

export const playbackQueue = pgTable("playback_queue", {
  chapterId: text("chapter_id").primaryKey(),
  position: integer("position").notNull(),
  at: bigint("at", { mode: "number" }).notNull(),
});

export const readerSettings = pgTable("reader_settings", {
  id: text("id").primaryKey(), // 'default'
  lang: text("lang").notNull().default("en"),
  prefsJson: text("prefs_json").notNull().default("{}"),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});
