// Client-side SPA Router with History Stack & Hash Synchronization

export function createNavigator({ onRouteChange, backBtn, forwardBtn }) {
  const historyStack = [];
  let historyIndex = -1;
  let currentRoute = { view: "home", param: null };

  function parseHash(hashStr) {
    const cleaned = (hashStr || "").replace(/^#/, "").trim();
    if (!cleaned) return { view: "home", param: null };
    const [view, ...rest] = cleaned.split("/");
    const param = rest.length ? decodeURIComponent(rest.join("/")) : null;
    const allowed = new Set(["home", "search", "library", "liked", "playlist", "album", "mix"]);
    if (!allowed.has(view)) return { view: "home", param: null };
    return { view, param };
  }

  function formatHash(route) {
    return route.param ? `#${route.view}/${encodeURIComponent(route.param)}` : `#${route.view}`;
  }

  function updateButtons() {
    if (backBtn) backBtn.disabled = historyIndex <= 0;
    if (forwardBtn) forwardBtn.disabled = historyIndex >= historyStack.length - 1;
  }

  function updateNavIndicators(route) {
    const activeKey = route.view;
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.classList.toggle("active", el.dataset.nav === activeKey);
    });

    document.querySelectorAll("[data-sidebar-route]").forEach((el) => {
      const match = el.dataset.sidebarRoute === formatHash(route);
      el.classList.toggle("active", match);
    });
  }

  function navigate(view, param = null, options = {}) {
    const { pushHistory = true, updateHash = true } = options;
    const nextRoute = { view, param };
    const nextHash = formatHash(nextRoute);
    const prevHash = formatHash(currentRoute);

    if (pushHistory && (historyIndex === -1 || nextHash !== prevHash)) {
      historyStack.splice(historyIndex + 1);
      historyStack.push(nextRoute);
      historyIndex = historyStack.length - 1;
    }

    currentRoute = nextRoute;

    if (updateHash && window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }

    updateButtons();
    onRouteChange(currentRoute);
    updateNavIndicators(currentRoute);
  }

  function goBack() {
    if (historyIndex <= 0) return;
    historyIndex -= 1;
    const route = historyStack[historyIndex];
    navigate(route.view, route.param, { pushHistory: false });
  }

  function goForward() {
    if (historyIndex >= historyStack.length - 1) return;
    historyIndex += 1;
    const route = historyStack[historyIndex];
    navigate(route.view, route.param, { pushHistory: false });
  }

  function init() {
    if (backBtn) backBtn.addEventListener("click", goBack);
    if (forwardBtn) forwardBtn.addEventListener("click", goForward);

    window.addEventListener("hashchange", () => {
      const parsed = parseHash(window.location.hash);
      navigate(parsed.view, parsed.param, { pushHistory: true, updateHash: false });
    });

    const initial = parseHash(window.location.hash);
    navigate(initial.view, initial.param, { pushHistory: true, updateHash: true });
  }

  return {
    init,
    navigate,
    goBack,
    goForward,
    getCurrentRoute: () => currentRoute,
    refreshActiveIndicators: () => updateNavIndicators(currentRoute),
  };
}
