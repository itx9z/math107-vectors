import { createContext, useContext, useEffect, useState } from "react";
import { course, lessons, questions, type Question } from "./data/course";
type Answer = { id: string; chosen: number; at: number };
type RecordData = {
  last: string;
  done: string[];
  answers: Answer[];
  dark: boolean;
  saved: string[];
};
const empty: RecordData = {
  last: lessons[0].id,
  done: [],
  answers: [],
  dark: matchMedia("(prefers-color-scheme: dark)").matches,
  saved: [],
};
function load(): RecordData {
  try {
    const obj = JSON.parse(localStorage.getItem(course.key) || "null");
    if (
      obj &&
      [obj.done, obj.saved, obj.answers].every(Array.isArray) &&
      lessons.some((l) => l.id === obj.last)
    )
      return obj;
  } catch {}
  return empty;
}
export function useProgress() {
  const [data, update] = useState(load);
  const [failed, fail] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = data.dark ? "dark" : "light";
    try {
      localStorage.setItem(course.key, JSON.stringify(data));
    } catch {
      fail(true);
    }
  }, [data]);
  const latest = new Map(data.answers.map((a) => [a.id, a.chosen]));
  const wrong = questions.filter(
    (q) => latest.has(q.id) && latest.get(q.id) !== q.answer,
  );
  const patch = (v: Partial<RecordData>) => update((old) => ({ ...old, ...v }));
  const toggle = (k: "done" | "saved", id: string) =>
    update((old) => ({
      ...old,
      [k]: old[k].includes(id)
        ? old[k].filter((x) => x !== id)
        : [...old[k], id],
    }));
  const record = (q: Question, chosen: number) =>
    update((old) => ({
      ...old,
      answers: [...old.answers, { id: q.id, chosen, at: Date.now() }],
    }));
  const index = lessons.findIndex((l) => l.id === data.last);
  const resume =
    (!data.done.includes(data.last)
      ? lessons[index]
      : [...lessons.slice(index + 1), ...lessons.slice(0, index)].find(
          (l) => !data.done.includes(l.id),
        )) ?? lessons[index];
  return { ...data, patch, toggle, record, latest, wrong, resume, failed };
}
export const Context = createContext<ReturnType<typeof useProgress> | null>(
  null,
);
export const useCourse = () => useContext(Context)!;
export const path = () => location.hash.slice(2).split("/");
export const go = (to: string) => {
  location.hash = "/" + to;
};
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064b-\u065f\u0670ـ]/g, "")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .trim();
export function matches(s: string) {
  const words = normalize(s).split(/\s+/);
  return lessons.filter((l) => {
    const value = normalize(
      [
        l.id,
        l.title,
        l.english,
        l.goal,
        ...l.explain,
        l.formula,
        l.warning,
        ...l.examples.flat(),
      ].join(" "),
    );
    return words.every((t) => value.includes(t));
  });
}
