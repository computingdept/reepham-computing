/* Shared classroom diagram lightbox. Opt in with data-classroom-zoom on a figure or SVG.
   Works with the existing SVG; no duplicate artwork or external dependency. */
(() => {
  "use strict";
  const selector = "[data-classroom-zoom]";
  let dialog;
  let opener;

  function prepareZoomTarget(target, image) {
    if (target.hasAttribute("data-classroom-zoom")) return;
    const label = image.getAttribute("aria-label") || image.getAttribute("alt") || image.querySelector?.("title")?.textContent || "learning diagram";
    target.setAttribute("data-classroom-zoom", "");
    target.setAttribute("tabindex", "0");
    target.setAttribute("role", "button");
    target.setAttribute("aria-label", "Enlarge " + label);
  }

  function enhanceTeachingFigures() {
    // Central compatibility pilots, no changes to lesson markup.
    // These paths are temporary rollout gates, not individual layout rules.
    if (/^\/lessons\/h446\/lesson-048\//i.test(location.pathname)) {
      document.querySelectorAll("#new-learning pre.h13-code, #i-do pre.h13-code").forEach(pre => {
        if (pre.querySelector("code")) pre.setAttribute("data-classroom-code-zoom", "");
      });
    }
    if (/^\/lessons\/h446\/lesson-033\//i.test(location.pathname)) {
      const hash = document.querySelector("#new-learning svg#nl033-hash");
      hash?.setAttribute("data-classroom-zoom-fit", "screen");
      hash?.setAttribute("data-classroom-zoom-state", "snapshot");
    }
    // Explicit code pilot only. Do not intercept editable code or flowchart toggles.
    document.querySelectorAll(".page [data-classroom-code-zoom]").forEach(panel => {
      if (panel.closest("a, button, [data-no-zoom], [data-interactive], [data-flowchart-code], [contenteditable='true'], .monaco-editor, .ace_editor, .CodeMirror") ||
          panel.querySelector("textarea, input, select, button, a, iframe, [contenteditable='true'], .monaco-editor, .ace_editor, .CodeMirror")) return;
      if (!panel.querySelector("pre") && !panel.matches("pre")) return;
      panel.setAttribute("data-classroom-zoom", "");
      panel.setAttribute("tabindex", "0");
      panel.setAttribute("role", "button");
      panel.setAttribute("aria-label", "Enlarge programming code");
    });
    if (/^\/lessons\/j277\/lesson-\d{3}\//i.test(location.pathname)) {
      const standaloneReference = document.querySelector("#new-learning .nl-reference > svg");
      if (standaloneReference) document.querySelector("#new-learning")?.classList.add("a1-visual-learning");
      // Preserve the existing J277 presentation and its figure-wide tap target.
      document.querySelectorAll("#new-learning svg, #i-do svg, #we-do svg").forEach(svg => {
        if (!svg.closest("[data-no-zoom], [data-flowchart-code]")) prepareZoomTarget(svg.closest("figure") || svg, svg);
      });
      return;
    }

    // H446 and modern KS3 use the same viewer. Enlarge only static learning
    // artwork: leave buttons, links, diagrams with controls and decorative icons alone.
    if (!/^\/lessons\/(?:h446|year[789])\/lesson-\d{3}\//i.test(location.pathname)) return;
    document.querySelectorAll(".page svg[role='img'], .page svg[aria-label], .page img:not(.iconimg)").forEach(image => {
      if (image.matches("[aria-hidden='true']") || image.closest("a, button, [role='button'], [data-no-zoom], [data-interactive], .rhsc-visual-zoom")) return;
      prepareZoomTarget(image, image);
    });
  }

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "rhsc-visual-zoom";
    dialog.setAttribute("aria-label", "Enlarged learning diagram");
    dialog.innerHTML = `
      <div class="rhsc-visual-zoom-toolbar">
        <strong>Learning diagram</strong>
        <button type="button" class="rhsc-visual-zoom-close" aria-label="Close enlarged diagram">✕ Close</button>
      </div>
      <div class="rhsc-visual-zoom-canvas" tabindex="0"></div>`;
    document.body.appendChild(dialog);
    dialog.querySelector(".rhsc-visual-zoom-close").addEventListener("click", () => dialog.close());
    // During the opt-in screen-fit pilot, arrows must not advance the lesson
    // behind the modal even when the enlarged canvas has keyboard focus.
    dialog.addEventListener("keydown", event => {
      if (!dialog.querySelector('svg[data-classroom-zoom-fit="screen"], .rhsc-zoom-code')) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
      }
    });
    dialog.querySelector(".rhsc-visual-zoom-canvas").addEventListener("click", event => {
      // A second tap returns to the same lesson step. Keep selected code open
      // so mouse users can drag-select and copy without dismissing the viewer.
      if (event.currentTarget.querySelector(".rhsc-zoom-code")) {
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed && event.currentTarget.contains(selection.anchorNode)) return;
        dialog.close();
        return;
      }
      if (event.target.closest?.("svg, img")) dialog.close();
    });
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      dialog.querySelector(".rhsc-visual-zoom-canvas").replaceChildren();
      dialog.querySelector(".rhsc-visual-zoom-toolbar strong").textContent = "Learning diagram";
      dialog.setAttribute("aria-label", "Enlarged learning diagram");
      opener?.focus({preventScroll: true});
      opener = null;
    });
    return dialog;
  }

  function snapshotSvgState(source, clone) {
    const properties = ["display", "visibility", "opacity", "fill", "fill-opacity",
      "stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "stroke-dashoffset",
      "font-family", "font-size", "font-weight", "text-anchor"];
    const originals = [source, ...source.querySelectorAll("*")];
    const copies = [clone, ...clone.querySelectorAll("*")];
    const idMap = new Map();
    originals.forEach((node, index) => {
      const copy = copies[index];
      if (node.id) {
        const fresh = "rhsc-expanded-" + node.id;
        idMap.set(node.id, fresh);
        copy.id = fresh;
      }
      const style = getComputedStyle(node);
      properties.forEach(property => copy.style.setProperty(property, style.getPropertyValue(property)));
      copy.style.setProperty("transition", "none");
      copy.style.setProperty("animation", "none");
    });
    // Keep marker, clip and other local fragment references inside the clone.
    copies.forEach(node => {
      for (const attribute of [...node.attributes]) {
        let value = attribute.value;
        value = value.replace(/url\(\s*['"]?#([^)'"]+)['"]?\s*\)/g,
          (full, id) => idMap.has(id) ? "url(#" + idMap.get(id) + ")" : full);
        if ((attribute.localName === "href") && value.startsWith("#") && idMap.has(value.slice(1))) {
          value = "#" + idMap.get(value.slice(1));
        }
        if (value !== attribute.value) node.setAttributeNS(attribute.namespaceURI, attribute.name, value);
      }
    });
  }

  function enlarge(figure) {
    const code = figure.hasAttribute("data-classroom-code-zoom");
    const image = code ? figure : figure.matches("svg, img") ? figure : figure.querySelector("svg, img");
    if (!image) return;
    const modal = ensureDialog();
    if (modal.open) return;
    opener = figure;
    const expanded = image.cloneNode(true);
    if (image.matches('svg[data-classroom-zoom-state="snapshot"]')) snapshotSvgState(image, expanded);
    expanded.removeAttribute("width");
    expanded.removeAttribute("height");
    expanded.removeAttribute("data-classroom-zoom");
    expanded.removeAttribute("tabindex");
    if (code) {
      expanded.classList.add("rhsc-zoom-code");
      expanded.removeAttribute("data-classroom-code-zoom");
      expanded.removeAttribute("role");
      expanded.removeAttribute("aria-label");
      modal.querySelector(".rhsc-visual-zoom-toolbar strong").textContent = "Programming code";
      modal.setAttribute("aria-label", "Enlarged programming code");
    } else if (expanded.tagName.toLowerCase() === "svg") {
      expanded.setAttribute("role", "img");
      const label = expanded.getAttribute("aria-label");
      if (label?.startsWith("Enlarge ")) expanded.setAttribute("aria-label", label.slice(8));
    }
    modal.querySelector(".rhsc-visual-zoom-canvas").replaceChildren(expanded);
    modal.showModal();
    modal.querySelector(".rhsc-visual-zoom-close").focus();
  }

  document.addEventListener("click", event => {
    const figure = event.target.closest?.(selector);
    if (figure && !(figure.hasAttribute("data-classroom-code-zoom") && window.getSelection()?.toString())) enlarge(figure);
  });
  document.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches?.(selector)) {
      event.preventDefault();
      enlarge(event.target);
    }
  });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enhanceTeachingFigures, {once:true});
  } else {
    enhanceTeachingFigures();
  }
})();
