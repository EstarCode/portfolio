import { useState, useEffect, useRef } from "react";
import type { Education, Certificate } from "../types";
import { Section } from "./Section";

interface EducationProps {
  education?: Education[];
  certificates?: Certificate[];
}

export function EducationSection({ education, certificates }: EducationProps) {
  const safeEdu = Array.isArray(education) ? education : [];
  const safeCerts = Array.isArray(certificates) ? certificates : [];

  const [activeCertIdx, setActiveCertIdx] = useState(0);
  const [certImgFailed, setCertImgFailed] = useState<Record<string, boolean>>({});
  const [isPaused, setIsPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [lightboxCert, setLightboxCert] = useState<Certificate | null>(null);
  const touchStartX = useRef<number | null>(null);

  const hasCerts = safeCerts.length > 0;
  const currentCert = hasCerts ? safeCerts[activeCertIdx] ?? safeCerts[0] ?? null : null;
  const effectivePaused = isPaused || userPaused || Boolean(lightboxCert);

  useEffect(() => {
    if (activeCertIdx >= safeCerts.length && safeCerts.length > 0) {
      setActiveCertIdx(0);
    }
  }, [safeCerts.length, activeCertIdx]);

  // Preload certificate images so slide transitions do not flash empty space
  useEffect(() => {
    if (typeof Image === "undefined") return;
    safeCerts.forEach((cert) => {
      if (cert.image) {
        const img = new Image();
        img.src = cert.image;
      }
    });
  }, [safeCerts]);

  useEffect(() => {
    if (safeCerts.length <= 1 || effectivePaused) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setActiveCertIdx((prev) => (prev + 1) % safeCerts.length);
    }, 4500);

    return () => clearInterval(interval);
    // Intentionally excludes activeCertIdx: restarting on every manual nav
    // would fire the timer immediately after a click. effectivePaused pauses it.
  }, [safeCerts.length, effectivePaused]);

  // Close certificate lightbox on Escape
  useEffect(() => {
    if (!lightboxCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxCert(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxCert]);

  const handlePrev = () => {
    setActiveCertIdx((prev) => (prev === 0 ? safeCerts.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveCertIdx((prev) => (prev + 1) % safeCerts.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0]?.clientX ?? null;
    if (touchEndX !== null) {
      const diffX = touchStartX.current - touchEndX;
      // Minimum swipe threshold of 45px
      if (diffX > 45) {
        handleNext();
      } else if (diffX < -45) {
        handlePrev();
      }
    }
    touchStartX.current = null;
  };

  if (safeEdu.length === 0 && !hasCerts) return null;

  return (
    <Section id="education" title="Education & Credentials">
      {/* Education — Timeline matching Experience */}
      {safeEdu.length > 0 && (
        <ul className="timeline" role="list" style={{ marginBottom: hasCerts ? "2.5rem" : 0 }}>
          {safeEdu.map((e, idx) => (
            <li key={(e.school || "") + idx} className="timeline-item">
              <div className="timeline-meta">
                <span className="timeline-org">{e.school}</span>
                {e.period && <span className="timeline-period">{e.period}</span>}
              </div>
              <div className="timeline-role">{e.degree}</div>
              {e.details && <p className="timeline-detail">{e.details}</p>}
            </li>
          ))}
        </ul>
      )}

      {/* Certificates — Auto-advancing showcase with manual controls */}
      {hasCerts && currentCert && (
        <div
          className={`cert-showcase${effectivePaused ? " is-paused" : ""}`}
          role="region"
          aria-roledescription="carousel"
          aria-label="Certifications"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setIsPaused(false);
            }
          }}
          onKeyDown={handleKeyDown}
        >
          <div className="cert-showcase-header">
            <div className="cert-header-left">
              <h3 className="cert-showcase-title">Certifications</h3>
              <span className="cert-counter">
                {activeCertIdx + 1} / {safeCerts.length}
              </span>
            </div>
            <div className="cert-nav-btns">
              {safeCerts.length > 1 && (
                <button
                  type="button"
                  className="cert-nav-btn"
                  onClick={() => setUserPaused((v) => !v)}
                  aria-pressed={userPaused}
                  aria-label={userPaused ? "Resume slideshow" : "Pause slideshow"}
                  title={userPaused ? "Resume slideshow" : "Pause slideshow"}
                >
                  {userPaused ? (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="4" width="4" height="16" />
                      <rect x="14" y="4" width="4" height="16" />
                    </svg>
                  )}
                </button>
              )}
              <button
                type="button"
                className="cert-nav-btn"
                onClick={handlePrev}
                aria-label="Previous certificate"
                title="Previous certificate"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                className="cert-nav-btn"
                onClick={handleNext}
                aria-label="Next certificate"
                title="Next certificate"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          <div
            className="cert-frame"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {!certImgFailed[currentCert.image] && currentCert.image ? (
              currentCert.verifyUrl ? (
                <a
                  href={currentCert.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cert-img-link is-verify"
                  title="Verify official credential (opens in new tab)"
                  aria-label={`Verify official credential for ${currentCert.title} (opens in new tab)`}
                >
                  <img
                    key={currentCert.image + activeCertIdx}
                    src={currentCert.image}
                    alt={`${currentCert.title} — ${currentCert.issuer} certificate`}
                    className="cert-img"
                    onError={() =>
                      setCertImgFailed((prev) => ({ ...prev, [currentCert.image]: true }))
                    }
                  />
                </a>
              ) : (
                <button
                  type="button"
                  className="cert-img-link is-preview"
                  onClick={() => setLightboxCert(currentCert)}
                  title="View enlarged certificate"
                  aria-label={`Enlarge ${currentCert.title} certificate`}
                >
                  <img
                    key={currentCert.image + activeCertIdx}
                    src={currentCert.image}
                    alt={`${currentCert.title} — ${currentCert.issuer} certificate`}
                    className="cert-img"
                    onError={() =>
                      setCertImgFailed((prev) => ({ ...prev, [currentCert.image]: true }))
                    }
                  />
                </button>
              )
            ) : (
              <div className="cert-fallback">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="12" cy="8" r="7" />
                  <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                </svg>
                <span>{currentCert.title}</span>
              </div>
            )}

            {/* Progress track */}
            {safeCerts.length > 1 && (
              <div className="cert-progress-track" aria-hidden="true">
                {safeCerts.map((c, idx) => (
                  <div
                    key={(c.image || c.title || "") + idx}
                    className={`cert-segment ${
                      idx === activeCertIdx ? "active" : idx < activeCertIdx ? "passed" : ""
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="cert-meta">
            <div>
              <p className="cert-title">{currentCert.title}</p>
              <p className="cert-issuer">
                {currentCert.issuer}
                {currentCert.date && ` · ${currentCert.date}`}
              </p>
            </div>
            <div className="cert-actions">
              <div className="cert-dots" role="group" aria-label="Certificate selectors">
                {safeCerts.map((cert, idx) => (
                  <button
                    key={(cert.image || cert.title || "") + idx}
                    type="button"
                    aria-current={idx === activeCertIdx ? "true" : undefined}
                    aria-label={`View certificate ${idx + 1}: ${cert.title}`}
                    className={`cert-dot ${idx === activeCertIdx ? "active" : ""}`}
                    onClick={() => setActiveCertIdx(idx)}
                  />
                ))}
              </div>
              {currentCert.verifyUrl ? (
                <a
                  href={currentCert.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cert-verify"
                  title="Verify official credential"
                  aria-label={`Verify credential for ${currentCert.title} (opens in new tab)`}
                >
                  Verify
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </a>
              ) : (
                <button
                  type="button"
                  className="cert-verify"
                  onClick={() => setLightboxCert(currentCert)}
                  aria-label={`View full certificate for ${currentCert.title}`}
                >
                  View Credential
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* In-page Lightbox Modal for certificate inspection */}
      {lightboxCert && (
        <div
          className="cert-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${lightboxCert.title} certificate preview`}
          onClick={() => setLightboxCert(null)}
        >
          <div className="cert-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="cert-lightbox-header">
              <div>
                <p className="cert-title">{lightboxCert.title}</p>
                <p className="cert-issuer">
                  {lightboxCert.issuer}
                  {lightboxCert.date && ` · ${lightboxCert.date}`}
                </p>
              </div>
              <button
                type="button"
                className="cert-nav-btn"
                onClick={() => setLightboxCert(null)}
                aria-label="Close certificate preview"
                autoFocus
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <img
              src={lightboxCert.image}
              alt={`${lightboxCert.title} — ${lightboxCert.issuer} certificate`}
              className="cert-lightbox-img"
            />
          </div>
        </div>
      )}
    </Section>
  );
}
