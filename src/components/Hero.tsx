import { useState } from "react";
import type { Profile } from "../types";

function isValidResumeUrl(url?: string): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === "#" || trimmed === "/") return false;
  const isHttp = /^https?:\/\/[^\s$.?#].[^\s]*$/i.test(trimmed);
  const isPath = /^\/[a-zA-Z0-9_\-./]+\.(pdf|doc|docx)$/i.test(trimmed);
  return isHttp || isPath;
}

export function Hero({ p }: { p: Profile }) {
  const rawPhotos =
    Array.isArray(p.photos) && p.photos.length > 0
      ? p.photos
      : p.avatarUrl
      ? [p.avatarUrl]
      : ["/assets/photos/photo1.jpg", "/assets/photos/photo2.jpg"];

  const photos = rawPhotos.length >= 2 ? rawPhotos.slice(0, 2) : rawPhotos;

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const canToggle = photos.length > 1;

  // Displayed photo:
  // When cursor hovers over frame with mouse, show the shadow photo (index 1)
  // When not hovering, show the selected photo (index 0 / bright by default)
  const displayedIdx = isHovered && canToggle ? (activeIdx === 0 ? 1 : 0) : activeIdx;

  const handleToggle = () => {
    if (canToggle) {
      setActiveIdx((prev) => (prev === 0 ? 1 : 0));
    }
  };

  const initials = (p.name || "AT")
    .trim()
    .split(/\s+/)
    .map((w) => w[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-editorial-grid">
        {/* Portrait */}
        <div className="hero-photo-column">
          <div
            className="hero-single-frame"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse" && canToggle) setIsHovered(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse" && canToggle) setIsHovered(false);
            }}
            onClick={canToggle ? handleToggle : undefined}
            role={canToggle ? "button" : undefined}
            tabIndex={canToggle ? 0 : undefined}
            aria-label={
              canToggle
                ? `Portrait photo ${displayedIdx + 1} of ${photos.length}. Click or tap to toggle alternative portrait.`
                : undefined
            }
            onKeyDown={
              canToggle
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleToggle();
                    }
                  }
                : undefined
            }
          >
            {photos.map((src, idx) => {
              const isVisible = idx === displayedIdx;
              const isFailed = failedImages[idx];
              return (
                <div
                  key={(src ?? "") + idx}
                  className={`frame-photo-layer ${isVisible ? "is-visible" : "is-hidden"}`}
                  aria-hidden={!isVisible}
                >
                  {!isFailed && src ? (
                    <img
                      src={src}
                      alt={`${p.name || "Abraham Tiruneh"} portrait`}
                      className="hero-photo-img"
                      width={240}
                      height={300}
                      loading="eager"
                      decoding="async"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [idx]: true }))
                      }
                    />
                  ) : (
                    <div className="hero-photo-fallback" aria-hidden="true">
                      {initials}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {canToggle && (
            <span className="hero-photo-tap-hint" aria-hidden="true">
              {displayedIdx + 1} / {photos.length} · Click or tap to switch
            </span>
          )}
        </div>

        {/* Identity */}
        <div className="hero-content-column">
          <h1 id="hero-title">{p.name || "Abraham Tiruneh"}</h1>
          <p className="role-headline">{p.headline || p.title || "Full-Stack Developer"}</p>
          {p.bio && <p className="lead">{p.bio}</p>}

          <div className="hero-meta-row">
            <span className="hero-location">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              {p.location}
            </span>
            {p.availability && (
              <span className="hero-availability-badge">
                <span className="availability-dot" aria-hidden="true" />
                {p.availability}
              </span>
            )}
          </div>

          <div className="actions">
            <a className="cta" href="#contact">Get in touch</a>
            {isValidResumeUrl(p.resumeUrl) && (
              <a
                className="ghost"
                href={p.resumeUrl}
                {...(/^https?:\/\//i.test(p.resumeUrl!)
                  ? { target: "_blank", rel: "noopener noreferrer", "aria-label": "Open resume in new tab" }
                  : { download: "resume.pdf", "aria-label": "Download resume (PDF)" })}
              >
                <span>Resume</span>
                {/^https?:\/\//i.test(p.resumeUrl!) && (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                )}
              </a>
            )}
            {p.socials?.github && (
              <a
                className="ghost"
                href={p.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${p.name ?? "Abraham"}'s GitHub profile (opens in new tab)`}
              >
                <span>GitHub</span>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
