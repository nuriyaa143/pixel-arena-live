"use client";

import { Check, Instagram, Mail, MapPin, Phone, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { str,safeLink } from "./lib/content";

const fields = ["name", "email", "subject", "message"] as const;
type Field = (typeof fields)[number];
type Errors = Partial<Record<Field, string>>;

export default function Contact({copy}:{copy?:Record<string,unknown>}) {
  const phone=str(copy?.phone,process.env.NEXT_PUBLIC_ARENA_PHONE??'');const email=str(copy?.email,process.env.NEXT_PUBLIC_ARENA_EMAIL??'');const instagram=str(copy?.instagram,process.env.NEXT_PUBLIC_ARENA_INSTAGRAM??'');
  const cards=[{Icon:Phone,label:'Telefon',value:phone,link:phone?`tel:${phone.replace(/[^+0-9]/g,'')}`:undefined},{Icon:Mail,label:'E-mail',value:email,link:email?`mailto:${email}`:undefined},{Icon:MapPin,label:'Ünvan',value:str(copy?.address,'Bakı, Azərbaycan'),link:safeLink(copy?.mapUrl)},{Icon:Instagram,label:'Instagram',value:instagram,link:instagram?safeLink(instagram)??`https://www.instagram.com/${encodeURIComponent(instagram.replace(/^@/,''))}/`:undefined}];
  const [errors, setErrors] = useState<Errors>({});
  const [complete, setComplete] = useState(false);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const validation: Errors = {};
    for (const field of fields) {
      const input = form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement;
      if (!String(values.get(field) ?? "").trim()) validation[field] = "Bu xananı doldur.";
      else if (input.validity.typeMismatch) validation[field] = "Düzgün e-mail ünvanı yaz.";
    }
    setErrors(validation);
    const firstInvalid = fields.find((field) => validation[field]);
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid) as HTMLElement).focus();
      setComplete(false);
      return;
    }
    if(busy)return;setBusy(true);setNotice("");setComplete(false);
    try {const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(values))});const data=await r.json();if(r.ok){form.reset();setComplete(true);}else setNotice(data.message??"Mesaj göndərilmədi.");}catch{setNotice("Bağlantı xətası.");}finally{setBusy(false); }
  }

  function fieldProps(name: Field) {
    return {
      id: `contact-${name}`,
      name,
      disabled: busy,
      required: true,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
      onChange: () => {
        setComplete(false);
        if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
      },
    };
  }

  function error(name: Field) {
    return errors[name] && <span className="contact-error" id={`contact-${name}-error`}>{errors[name]}</span>;
  }

  return <section className="shell section contact contact-page">
    <div className="section-header contact-heading">
      <div className="section-tag"><span /> ƏLAQƏ</div>
      <h1>{str(copy?.title,"Bizimlə əlaqə saxla!")}</h1>
      <p>{str(copy?.intro,"Sualların, təkliflərin və ya rezervasiya ilə bağlı müraciətlərin var? Bizimlə əlaqə saxla!")}</p>
    </div>
    <div className="contact-grid">
      <div className="contact-cards">
        {cards.map(({ Icon, label, value, link }) => {
          const content = <><span className="zone-icon"><Icon size={21} aria-hidden="true" /></span><div><h2>{label}</h2><p>{value || "Tezliklə əlavə olunacaq"}</p></div></>;
          return link
            ? <a className="panel contact-card" href={link} key={label}>{content}</a>
            : <div className="panel contact-card" key={label}>{content}</div>;
        })}
      </div>
      <div className="panel contact-form-panel">
        <h2>Mesaj yaz</h2>
        <p className="contact-note">Mesajın idarəetmə panelinə göndərilir.</p>
        <form className="contact-form" noValidate onSubmit={submit}>
          <div className="contact-form-row">
            <div><label htmlFor="contact-name">Ad və soyad</label><input {...fieldProps("name")} autoComplete="name" maxLength={120} />{error("name")}</div>
            <div><label htmlFor="contact-email">E-mail ünvanı</label><input {...fieldProps("email")} type="email" autoComplete="email" maxLength={254} />{error("email")}</div>
          </div>
          <div><label htmlFor="contact-subject">Mövzu</label><input {...fieldProps("subject")} maxLength={140} />{error("subject")}</div>
          <div><label htmlFor="contact-message">Mesaj</label><textarea {...fieldProps("message")} rows={5} maxLength={3000} />{error("message")}</div>
          <button type="submit" disabled={busy} className="button primary">Mesajı göndər <Send size={17} aria-hidden="true" /></button>
          <div role="status">{notice}{complete && <p className="contact-success"><Check size={19} aria-hidden="true" /> Mesajınız uğurla göndərildi.</p>}</div>
        </form>
      </div>
    </div>
  </section>;
}
