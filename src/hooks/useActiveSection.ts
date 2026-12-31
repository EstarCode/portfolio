import { useEffect, useState } from "react";

/** Returns the id of the section currently crossing the upper part of the viewport. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string>("");
  const idKey = ids.join(",");

  useEffect(() => {
    const list = idKey.split(",").filter(Boolean);
    const els = list
      .map((id) => document.getElementById(id))
      .filter((e): e is HTMLElement => e !== null);

    if (els.length === 0) return;

    const updateActive = () => {
      if (window.scrollY < 120) {
        setActive("");
        return;
      }
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 60
      ) {
        const lastId = list[list.length - 1];
        if (lastId) setActive(lastId);
        return;
      }
      // Pick the furthest-down section whose top has crossed the upper 35% trigger line
      // (avoids intersectionRatio bias where short sections overtake tall ones prematurely)
      const triggerY = Math.max(110, window.innerHeight * 0.35);
      let current = "";
      for (const el of els) {
        if (el.getBoundingClientRect().top <= triggerY) {
          current = el.id;
        }
      }
      setActive(current);
    };

    updateActive();

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActive();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [idKey]);

  return active;
}
