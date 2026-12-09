import { activate, signIn } from "./actions";

export const dynamic = "force-dynamic";

const notices: Record<string, string> = {
  config: "Supabase bağlantısı konfiqurasiya edilməyib.",
  invalid: "E-poçt ünvanı və ya şifrə yanlışdır.",
  owner: "Bu hesabın idarə panelinə giriş icazəsi yoxdur.",
  activation: "Sahibin e-poçt ünvanını və 12–72 simvoldan ibarət şifrəni yoxla.",
  confirmed: "E-poçt təsdiqləndi. Sahib icazəsi verildikdən sonra daxil ola bilərsən.",
  "confirm-error": "Təsdiq linki etibarsızdır və ya vaxtı bitib.",
  "mail-error": "Təsdiq məktubu göndərilə bilmədi. Bir az sonra yenidən yoxla.",
  mail: "Təsdiq məktubunu e-poçtunda yoxla. Hesab təsdiqləndikdən sonra admin girişinin aktivləşdirilməsi tamamlanacaq.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return <main className="admin-login">
    <section className="panel admin-box">
      <div className="section-tag"><span /> PIXEL ARENA</div>
      <h1>İdarə panelinə giriş</h1>
      {status && Object.hasOwn(notices, status) && <p role="status" className="admin-notice">{notices[status]}</p>}
      <form action={signIn} className="admin-form">
        <label>E-poçt<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
        <label>Şifrə<input name="password" type="password" autoComplete="current-password" required maxLength={256} /></label>
        <button type="submit" className="button primary">Daxil ol</button>
      </form>
      {process.env.ARENA_OWNER_EMAIL && <details>
        <summary>İlk giriş üçün hesabı aktivləşdir</summary>
        <form action={activate} className="admin-form">
          <label>E-poçt<input name="email" type="email" autoComplete="username" required /></label>
          <label>Yeni şifrə<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required /></label>
          <button type="submit" className="button outline">Təsdiq məktubu göndər</button>
        </form>
      </details>}
    </section>
  </main>;
}
