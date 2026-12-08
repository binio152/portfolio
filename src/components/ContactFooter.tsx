import { useState } from "react";
import { Copy, Check, Mail, ExternalLink, FileDown, Phone } from "lucide-react";
import { Lang, PROFILE, UI_COPY, t } from "../data/portfolioData";

interface ContactFooterProps {
  lang: Lang;
}

export function ContactFooter({ lang }: ContactFooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback if clipboard permission is blocked
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <footer
      id="contact"
      className="bg-[var(--bg-canvas)] py-16 sm:py-20 lg:py-20 xl:py-24"
    >
      <div className="mx-auto w-full max-w-none px-4 sm:px-6 lg:px-16 xl:px-24">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {t(UI_COPY.contact.heading, lang)}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {t(UI_COPY.contact.desc, lang)}
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`tel:${PROFILE.phone}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)]"
                >
                  <Phone
                    className="h-4 w-4 text-[var(--accent-signal)]"
                    aria-hidden="true"
                  />
                  <span translate="no">{PROFILE.phone}</span>
                </a>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-signal)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(86,111,232,0.18)] transition-colors hover:brightness-105"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span translate="no">{PROFILE.email}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)]"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[#34D399]"
                        aria-hidden="true"
                      />
                      <span>
                        {lang === "ko"
                          ? "복사됨"
                          : lang === "vi"
                            ? "Đã chép"
                            : "Copied"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy
                        className="h-4 w-4 text-[var(--text-secondary)]"
                        aria-hidden="true"
                      />
                      <span>{t(UI_COPY.contact.copyEmail, lang)}</span>
                    </>
                  )}
                </button>
              </div>

              <div
                aria-live="polite"
                className="min-h-[1.25rem] text-xs text-[#34D399]"
              >
                {copied ? t(UI_COPY.contact.copied, lang) : ""}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
                <a
                  href={PROFILE.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                >
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(UI_COPY.nav.downloadCv, lang)}</span>
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p className="font-mono-tech">
            {" "}
            © {new Date().getFullYear()} Binio152
          </p>
        </div>
      </div>
    </footer>
  );
}
