import { useSyncExternalStore } from "react";

/**
 * Runs while the HTML is still being read. The server cannot tell members and returning visitors
 * from new ones, so it sends the first-visit page; only this browser knows what is stored. The
 * parent element gets `data-member` or `data-returning`, and CSS shows a placeholder instead.
 */
const MARK = `try{const d=document.currentScript.parentElement.dataset;for(const k in localStorage)if(/^sb-.+-auth-token/.test(k))d.member="";if(localStorage.getItem("sonevo:guest_diagnosis_v1"))d.returning=""}catch{}`;

const never = () => () => {};

export function MarkVisitor() {
  // Only in the server's HTML: scripts rendered later in the browser do not run.
  const fromServer = useSyncExternalStore(
    never,
    () => false,
    () => true,
  );
  return fromServer ? <script dangerouslySetInnerHTML={{ __html: MARK }} /> : null;
}
