import { articles } from "./editorial-data";
import { zones } from "./demo";

export const navigation = [
  ["Ana səhifə", "/"],
  ["Oyun zonaları", "/oyun-zonalari"],
  ["Qiymətlər", "/qiymetler"],
  ["Turnirlər və liderlər", "/turnirler"],
  ["Bloq", "/bloq"],
  ["Haqqımızda", "/haqqimizda"],
  ["Əlaqə", "/elaqe"],
] as const;

type NavPath = (typeof navigation)[number][1];
type GamePath = `/oyun-zonalari/${(typeof zones)[number]["id"]}`;
type ArticlePath = `/bloq/${string}`;
export type ArenaPath = NavPath | GamePath | ArticlePath | "/liderler";

export const routes: { path: ArenaPath; title: string }[] = [
  { path: "/liderler", title: "Turnirlər və liderlər" },
  ...articles.map(({ slug, title }) => ({ title, path: `/bloq/${slug}` as const })),
  ...navigation.map(([title, path]) => ({ title, path })),
  ...zones.map(({ id, name }) => ({ title: name, path: `/oyun-zonalari/${id}` as const })),
];
