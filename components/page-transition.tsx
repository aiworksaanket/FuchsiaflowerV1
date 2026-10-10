"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useRef } from "react";

type NavigateOptions = { scroll?: boolean };

function canTransition() {
  if (typeof document.startViewTransition !== "function") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  // iOS hit-tests elements with view-transition-name poorly, and a transition
  // that outlives the tap leaves a snapshot over the page. Native navigation
  // is reliable there.
  if (window.matchMedia("(pointer: coarse)").matches) return false;
  return true;
}

function contentMark() {
  const slot = document.querySelector("[data-page-slot]");
  const text = slot?.textContent ?? "";
  return `${text.length}:${text.slice(0, 240)}`;
}

function destination(href: string) {
  return new URL(href, window.location.href);
}

function sameDocument(url: URL) {
  return url.pathname === window.location.pathname && url.search === window.location.search;
}

function waitForNextView(url: URL, scroll: boolean) {
  const slot = document.querySelector("[data-page-slot]");
  const before = contentMark();
  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      window.clearTimeout(timer);
      if (scroll) window.scrollTo(0, 0);
      resolve();
    };
    const ready = () => {
      if (done) return;
      const current = new URL(window.location.href);
      const arrived = current.pathname === url.pathname && current.search === url.search;
      const changed = contentMark() !== before;
      const busy = document.querySelector("[data-page-slot] [aria-busy='true']");
      if (arrived && changed && !busy) finish();
    };
    const observer = new MutationObserver(ready);
    if (slot) observer.observe(slot, { childList: true, subtree: true, characterData: true });
    const timer = window.setTimeout(finish, 800);
    ready();
  });
}

let navigating = false;

function runTransition(href: string, update: () => void, scroll: boolean, moved = false) {
  const url = destination(href);
  if ((!moved && sameDocument(url)) || navigating || !canTransition()) {
    update();
    return;
  }
  const root = document.documentElement;
  root.classList.add("is-navigating");
  navigating = true;
  const release = () => {
    navigating = false;
    root.classList.remove("is-navigating");
  };
  let transition: ViewTransition;
  try {
    transition = document.startViewTransition(async () => {
      update();
      await waitForNextView(url, scroll);
    });
  } catch {
    release();
    update();
    return;
  }
  const failSafe = window.setTimeout(release, 2000);
  transition.finished.finally(() => {
    window.clearTimeout(failSafe);
    release();
  });
}

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const slotRef = useRef<HTMLDivElement>(null);
  const firstPath = useRef(true);

  useEffect(() => {
    const push = router.push.bind(router);
    const replace = router.replace.bind(router);

    router.push = (href: string, options?: NavigateOptions) => {
      if (options?.scroll === false) {
        push(href, options);
        return;
      }
      runTransition(href, () => push(href, options), true);
    };
    router.replace = (href: string, options?: NavigateOptions) => {
      if (options?.scroll === false) {
        replace(href, options);
        return;
      }
      runTransition(href, () => replace(href, options), true);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("button, input, textarea, select, label")) return;
      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      const raw = anchor.getAttribute("href");
      if (!raw || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || sameDocument(url)) return;
      if (!canTransition()) return;
      event.preventDefault();
      router.push(url.pathname + url.search + url.hash);
    };

    let replaying = false;
    const onPopState = (event: PopStateEvent) => {
      if (replaying || !event.state?.__NA || !canTransition() || navigating) return;
      event.stopImmediatePropagation();
      const state = event.state;
      const href = window.location.pathname + window.location.search + window.location.hash;
      runTransition(
        href,
        () => {
          replaying = true;
          window.dispatchEvent(new PopStateEvent("popstate", { state }));
          replaying = false;
        },
        false,
        true,
      );
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState, true);

    return () => {
      router.push = push;
      router.replace = replace;
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState, true);
    };
  }, [router]);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    if (canTransition()) return;
    slot.classList.remove("page-enter");
    void slot.offsetWidth;
    slot.classList.add("page-enter");
  }, [pathname]);

  return (
    <div className="page-frame">
      <div ref={slotRef} className="page-slot" data-page-slot="" data-route={pathname}>
        {children}
      </div>
    </div>
  );
}
