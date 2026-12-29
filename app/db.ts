import { get, set, entries } from "idb-keyval";
import tasks from "../tasks.json";
export type Task = (typeof tasks)[number];
export type User = {
  id: string;
  name: string;
  email: string;
  tutor: boolean;
  grade?: string;
  goal?: string;
  date?: string;
  topics?: string[];
  notify?: boolean;
};
export type RecordData = {
  id: string;
  owner: string;
  kind: string;
  task?: string;
  at: string;
  answer?: string;
  ok?: boolean;
  photos?: string[];
  comment?: string;
  status?: string;
  feedback?: string;
  reviewed?: string;
  user?: User;
  item?: Task;
};
export const demo = ["student", "tutor"].map((id, i) => ({
  id,
  email: id + "@example.com",
  name: i ? "Репетитор" : "Ученик",
  tutor: !!i,
}));
export async function read() {
  return (await entries()).filter(([k]) => String(k).startsWith("row:")).map(([,v]) => v as RecordData);
}
export async function save(r: RecordData) {
  return set("row:" + r.id, r);
}
export async function photo(path: string) {
  return await get<string>(path);
}
export async function upload(f: File, owner: string) {
  if (
    !["image/jpeg", "image/webp", "image/png"].includes(f.type) ||
    f.size > 10485760
  )
    throw Error("Нужны JPG, PNG или WEBP до 10 МБ");
  const img = await createImageBitmap(f),
    c = document.createElement("canvas"),
    s = Math.min(1, 2200 / Math.max(img.width, img.height));
  c.width = Math.max(1, img.width * s);
  c.height = Math.max(1, img.height * s);
  let g = c.getContext("2d")!;
  g.fillStyle = "white";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  const path = owner + "/" + crypto.randomUUID() + ".jpg";
  await set(path, c.toDataURL("image/jpeg", 0.88));
  return path;
}
export function normalize(a: string) {
  let v = a.trim().toLowerCase().replaceAll("−", "-").replace(",", ".");
  if (/^[-+]?(?:\d+\.?\d*|\.\d+)(?:\s*\/\s*[-+]?\d+)?$/.test(v)) {
    const [n, d = 1] = v.split("/").map(Number);
    if (d && Number.isFinite(n / d)) return n / d;
  }
  return v;
}
