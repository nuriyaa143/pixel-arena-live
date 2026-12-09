"use client";

import { ArrowDown, ArrowLeft, ArrowUpRight, Gamepad2, Headset, Monitor, Trophy, UsersRound } from "lucide-react";
import { useState } from "react";
import { articles } from "./editorial-data";
import { str, type Article } from "./lib/content";
import type { ArenaPath } from "./routes";


type Href = (path: ArenaPath) => string;

function Services({ href }: { href: Href }) {
  return <aside className="panel universe-cta">
    <div><h2>Zal kirayəsi və satışı</h2><p>Tədbir üçün oyun zalı axtarırsan, yoxsa öz oyun məkanını qurmaq istəyirsən? Pixel Arena ilə imkanları müzakirə et.</p></div>
    <a className="button primary" href={href("/elaqe")}>Təklif üçün əlaqə saxla <ArrowUpRight size={17} /></a>
  </aside>;
}

export function Universe({ href, items=articles, copy }: { href: Href; items?:readonly Article[];copy?:Record<string,unknown> }) {
  const [category, setCategory] = useState<Article["category"] | null>(null);
  const categories = [...new Set(items.map((article) => article.category))];
  const visibleArticles = category ? items.filter((article) => article.category === category) : items;

  return <div className="universe">
    <section className="shell section universe-hero">
      <div className="universe-city" aria-hidden="true" />
      <div className="universe-intro">
        <div className="section-tag"><span /> PIXEL UNIVERSE</div>
        <h1 lang="en">{str(copy?.headline,"BEYOND THE PIXEL WORLD")}</h1>
        <p>{str(copy?.intro,"Oyun texnologiyası, arena mədəniyyəti və gələcəyin oyun məkanları haqqında Pixel Arena-nın rəqəmsal jurnalı.")}</p>
        <button type="button" className="button outline" onClick={() => {
          const heading = document.getElementById("universe-articles");
          heading?.focus({ preventScroll: true });
          heading?.scrollIntoView({ block: "start" });
        }}>Məqalələri kəşf et <ArrowDown size={17} /></button>
      </div>
    </section>
    <section className="shell section universe-collection" aria-labelledby="universe-articles">
      <div className="section-header"><h2 id="universe-articles" tabIndex={-1}>Məqalələr<span>.</span></h2></div>
      <div className="filters universe-filters" role="group" aria-label="Məqalə kateqoriyaları">
        <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)}>Hamısı</button>
        {categories.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)} lang="en">{item}</button>)}
      </div>
      <div className="universe-grid" data-filtered={category !== null}>
        {visibleArticles.map((article) => <article key={article.slug} className="panel universe-card" data-color={article.color}>
          <a href={href(`/bloq/${article.slug}`)}>
            <img src={article.image} alt={article.alt} width="508" height="508" loading="lazy" />
            <div className="universe-card-copy"><span className="universe-category" lang="en">{article.category}</span><h3>{article.title}</h3><p>{article.summary}</p><span className="universe-read">Oxu <ArrowUpRight size={16} aria-hidden="true" /></span></div>
          </a>
        </article>)}
      </div>
      <Services href={href} />
    </section>
  </div>;
}

export function EditorialArticle({ article, href }: { article: Article; href: Href }) {
  return <div className="universe">
    <section className="shell section editorial-detail">
      <a className="back-link" href={href("/bloq")}><ArrowLeft size={16} /> Pixel Universe</a>
      <article data-color={article.color}>
        <header className="editorial-heading">
          <span className="universe-category" lang="en">{article.category}</span>
          <h1>{article.title}</h1><p>{article.summary}</p>
        </header>
        <img className="editorial-cover" src={article.image} alt={article.alt} width="508" height="508" fetchPriority="high" />
        <div className="editorial-body">
          {article.sections.map(([title, copy]) => <section key={title}><h2>{title}</h2><p>{copy}</p></section>)}
          <section className="panel editorial-sources">
            <h2>Mənbələr</h2>
            <ul>{article.sources.map((source) => <li key={source.url}>
              <strong>{source.publisher}</strong>
              <a href={source.url}><span lang="en">{source.title}</span><ArrowUpRight size={16} aria-hidden="true" /></a>
              <span className="source-url">{source.url}</span>
            </li>)}</ul>
          </section>
        </div>
      </article>
      <Services href={href} />
    </section>
  </div>;
}

const facilities = [
  { Icon: Monitor, title: "Müasir oyun kompüterləri", detail: "Fərdi məşq və komanda oyunu üçün PC stansiyaları." },
  { Icon: Gamepad2, title: "PlayStation və konsol oyunları", detail: "Dostlarınla eyni ekranda yarışa biləcəyin konsol zonası." },
  { Icon: Headset, title: "VR zonası", detail: "Virtual reallıqda yeni oyun dünyalarını kəşf et." },
  { Icon: UsersRound, title: "Dostlarla multiplayer", detail: "Komandanı yığ, yan-yana oyun yerləri seç və birlikdə oyna." },
  { Icon: Trophy, title: "Turnirlər və yarışlar", detail: "Arena turnirlərində bacarıqlarını sına və nəticələri izlə." },
];

export function About({ href,copy }: { href: Href;copy?:Record<string,unknown> }) {
  const list=Array.isArray(copy?.facilities)?copy.facilities.map((f,i)=>({Icon:facilities[i%facilities.length].Icon,title:str(f?.title),detail:str(f?.detail??f?.description)})):facilities;
  return <section className="shell section about-page">
    <div className="panel about-intro">
      <div className="about-copy">
        <div className="section-tag"><span /> PIXEL ARENA</div>
        <h1>{str(copy?.title,"Haqqımızda")}<span>.</span></h1>
        <h2>{str(copy?.missionTitle,"Missiyamız")}</h2>
        <p>{str(copy?.mission,"Oyun həvəskarlarına rahat, keyfiyyətli və əyləncəli oyun mühiti təqdim etmək.")}</p>
        <a className="button outline" href={href("/oyun-zonalari")}>Oyun zonalarına bax <ArrowUpRight size={17} /></a>
      </div>
      <img src="/about-arena.webp" alt="Neon işıqlı Pixel Arena zalının konsept görüntüsü" width="1280" height="854" />
    </div>
    <div className="section-header about-facilities-heading"><h2>{str(copy?.facilitiesTitle,"İmkanlarımız")}<span>.</span></h2></div>
    <div className="facility-grid">
      {list.map(({ Icon, title, detail }) => <article className="panel facility-card" key={title}>
        <span className="zone-icon"><Icon size={24} aria-hidden="true" /></span><h3>{title}</h3><p>{detail}</p>
      </article>)}
    </div>
  </section>;
}
