/**
 * Device layout selection based on the usable viewport, not user-agent strings.
 * CSS media queries still provide the first-paint responsive fallback; these
 * data attributes are for small interaction and presentation differences.
 */
export function initDeviceLayout() {
  const root = document.documentElement;
  const coarsePointer = window.matchMedia("(pointer: coarse)");
  const finePointer = window.matchMedia("(pointer: fine)");

  const update = () => {
    const width = window.visualViewport?.width || window.innerWidth;
    const height = window.visualViewport?.height || window.innerHeight;
    let device = "desktop";
    const compactLandscapePhone = coarsePointer.matches && width <= 900 && height <= 500;
    if (width <= 640 || compactLandscapePhone) device = "phone";
    else if (width <= 1024) device = "tablet";

    root.dataset.device = device;
    root.dataset.input = coarsePointer.matches ? "touch" : (finePointer.matches ? "pointer" : "unknown");
    root.dataset.orientation = width > height ? "landscape" : "portrait";
    root.classList.toggle("is-touch-device", coarsePointer.matches);
    root.classList.toggle("is-phone-layout", device === "phone");
  };

  update();
  window.addEventListener("resize", update, { passive: true });
  window.addEventListener("orientationchange", update, { passive: true });
  window.visualViewport?.addEventListener("resize", update, { passive: true });
  const listenMediaChange = query => {
    if (typeof query.addEventListener === "function") query.addEventListener("change", update);
    else query.addListener?.(update); // Safari versions before MediaQueryList.addEventListener.
  };
  const unlistenMediaChange = query => {
    if (typeof query.removeEventListener === "function") query.removeEventListener("change", update);
    else query.removeListener?.(update);
  };
  listenMediaChange(coarsePointer);
  listenMediaChange(finePointer);

  return () => {
    window.removeEventListener("resize", update);
    window.removeEventListener("orientationchange", update);
    window.visualViewport?.removeEventListener("resize", update);
    unlistenMediaChange(coarsePointer);
    unlistenMediaChange(finePointer);
  };
}
