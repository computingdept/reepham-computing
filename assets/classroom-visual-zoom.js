/* Shared classroom diagram lightbox. Opt in with data-classroom-zoom on a figure or SVG.
   Works with the existing SVG; no duplicate artwork or external dependency. */
(() => {
  "use strict";
  if (window.__rhscClassroomZoomInstalled) return;
  window.__rhscClassroomZoomInstalled = true;
  const selector = "[data-classroom-zoom]";
  let dialog;
  let opener;
  let workedSource;
  let returnScope;
  let workedObserver;
  let closeForNavigation = false;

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

  // Common course rule: dynamically rendered teaching artwork can be enlarged.
  const teachingSvgSelector = "svg.pilot-visual, svg[role='img'], svg[aria-label], .donow-review-answer svg[viewBox], .review-answer svg[viewBox], .nl-explanation svg[viewBox], .ido-explanation svg[viewBox], .wedo-explanation svg[viewBox], .j277-model-explanation svg[viewBox], .answer-pane svg[viewBox], .solution-card svg[viewBox]";
  function prepareDynamicTeachingSvg(image) {
    if (!image.matches(teachingSvgSelector) || !image.closest(".page, .answer-page") ||
        image.matches("[aria-hidden='true'], .icon, .iconimg, .lucide, [data-icon]") ||
        image.closest("a, button, [data-no-zoom], [data-interactive], [data-flowchart-code], [contenteditable='true'], .rhsc-visual-zoom, [aria-hidden='true']") ||
        image.querySelector("a, button, [role='button'], [tabindex], [onclick], [data-interactive], foreignObject input, foreignObject select, foreignObject textarea")) return false;
    const existing = image.closest(selector);
    if (!existing && image.closest("[role='button'], [onclick]")) return false;
    if (!image.hasAttribute("viewBox")) return false;
    const vb=image.viewBox?.baseVal;
    if (!existing && vb && vb.width<=40 && vb.height<=40 && !image.classList.contains("pilot-visual")) return false;
    image.setAttribute("data-classroom-zoom-fit", "screen");
    image.setAttribute("data-classroom-zoom-state", "snapshot");
    if (!existing) prepareZoomTarget(image,image);
    return true;
  }

  function installDynamicTeachingZoom() {
    if (!/^\/lessons\/(?:j277|h446)\/lesson-\d{3}(?:\/|\.html|$)/i.test(location.pathname)) return;
    const scan = node => {
      if (node.nodeType!==1 || node.closest(".rhsc-visual-zoom")) return;
      if (node.matches("svg")) prepareDynamicTeachingSvg(node);
      else node.querySelectorAll(teachingSvgSelector).forEach(prepareDynamicTeachingSvg);
    };
    scan(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) scan(node);
    });
    observer.observe(document.body,{childList:true,subtree:true});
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
    // Static fallback modal must not advance a hidden lesson.
    dialog.addEventListener("keydown", event => {
      if (dialog.classList.contains("rhsc-docked-zoom")) return;
      if (["ArrowLeft","ArrowRight","PageUp","PageDown"].includes(event.key) ||
          (isExamLesson() && ["n","p"].includes(event.key.toLowerCase()))) {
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
      workedObserver?.disconnect();
      workedObserver = null;
      dialog.classList.remove("rhsc-worked-mode","rhsc-docked-zoom");
      document.body.classList.remove("rhsc-docked-zoom-open");
      for (const p of ["--zoom-top","--zoom-right","--zoom-bottom","--zoom-left"]) dialog.style.removeProperty(p);
      const focusTarget = opener?.isConnected ? opener : returnScope?.querySelector(selector);
      if (!closeForNavigation) focusTarget?.focus({preventScroll: true});
      closeForNavigation = false;
      opener = null;
      workedSource = null;
      returnScope = null;
      window.H446OptionalBridge?.refresh?.();
    });
    return dialog;
  }

  function snapshotSvgState(source, clone) {
    const properties = ["display", "visibility", "opacity", "fill", "fill-opacity",
      "stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "stroke-dashoffset",
      "font-family", "font-size", "font-weight", "text-anchor",
      "color", "text-decoration"];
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

  function workedPanelFor(figure, image) {
    const stepper = image.closest(".lesson-stepper");
    if (stepper?.lessonStepper && typeof stepper.lessonStepper.step === "function" &&
        typeof stepper.lessonStepper.canStep === "function") return stepper;
    const panel = image.closest(".worked-pilot, .donow-review-answer, .nl-explanation, .ido-explanation, .wedo-explanation, .j277-model-explanation, .answer-pane, .solution-card");
    // Do not make inert copies of arbitrary interactive controls or editors.
    if (panel && !panel.querySelector("button, input, textarea, select, iframe, [contenteditable='true'], [data-interactive], [data-flowchart-code]")) return panel;
    return null;
  }

  function refreshWorked() {
    if (!workedSource || !dialog) return;
    const copy = workedSource.cloneNode(true);
    copy.classList.add("rhsc-zoom-worked");
    copy.removeAttribute("id");
    // HTML IDs must not duplicate the live lesson. SVG references are remapped
    // by snapshotSvgState so arrowheads/clip paths still point into the copy.
    const originals = [...workedSource.querySelectorAll("svg")];
    const clones = [...copy.querySelectorAll("svg")];
    originals.forEach((source,index) => {
      const clone=clones[index];
      snapshotSvgState(source,clone);
      clone.removeAttribute("width");
      clone.removeAttribute("height");
      clone.removeAttribute("data-classroom-zoom-fit");
      clone.setAttribute("role","img");
      const label=clone.getAttribute("aria-label");
      if(label?.startsWith("Enlarge ")) clone.setAttribute("aria-label",label.slice(8));
    });
    copy.querySelectorAll("[id]").forEach(node => {
      if (!node.closest("svg")) node.removeAttribute("id");
    });
    [copy,...copy.querySelectorAll(selector)].forEach(node => {
      node.removeAttribute("data-classroom-zoom");
      node.removeAttribute("tabindex");
      if(node.getAttribute("role")==="button") node.removeAttribute("role");
    });
    dialog.querySelector(".rhsc-visual-zoom-canvas").replaceChildren(copy);
  }

  // Use the original navigation DOM in its existing location. A non-modal
  // overlay occupies only the teaching area; the footer is never cloned,
  // moved, resized or made inert by a top-layer modal.
  function dockBounds() {
    const nav=document.querySelector(".navwrap");
    const previous=document.getElementById("previous"),next=document.getElementById("advance");
    if (!nav || !previous || !next || !nav.contains(previous) || !nav.contains(next)) return null;
    const r=nav.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight;
    const visible=node=>{const b=node.getBoundingClientRect();return b.width>0&&b.height>0&&b.top>=0&&b.bottom<=h+2&&b.left>=0&&b.right<=w+2;};
    if (!visible(previous)||!visible(next)) return null;
    let top=0,right=0,bottom=0,left=0;
    if (r.width>=w*.8 && r.bottom>=h-3 && r.height<h*.5) bottom=Math.max(0,h-r.top);
    else if (r.width>=w*.8 && r.top<=3 && r.height<h*.5) top=Math.max(0,r.bottom);
    else if (r.left<=3 && r.height>=h*.8 && r.width<w*.5) left=Math.max(0,r.right);
    else return null;
    for (const header of document.querySelectorAll(".signal-wrap, .phase-meta, .lesson-header")) {
      const b=header.getBoundingClientRect();
      if (b.width>0 && b.height>0 && b.top>=0 && b.top<=top+8 && b.bottom<h-bottom-160) top=Math.max(top,b.bottom);
    }
    if (h-top-bottom<160||w-left-right<160) return null;
    return {top,right,bottom,left};
  }

  function positionDock(bounds) {
    for (const [key,value] of Object.entries(bounds)) dialog.style.setProperty("--zoom-"+key,Math.ceil(value)+"px");
  }

  function openViewer(modal) {
    const bounds=dockBounds();
    if (bounds) {
      modal.classList.add("rhsc-docked-zoom");
      positionDock(bounds);
      document.body.classList.add("rhsc-docked-zoom-open");
      modal.show();
      if (workedSource) {
        workedObserver=new MutationObserver(()=>{
          if (modal.open && workedSource?.isConnected) refreshWorked();
        });
        workedObserver.observe(workedSource,{subtree:true,childList:true,characterData:true,attributes:true});
      }
    } else modal.showModal();
    modal.querySelector(".rhsc-visual-zoom-close").focus({preventScroll:true});
  }

  function dockedOpen() {
    return dialog?.open && dialog.classList.contains("rhsc-docked-zoom");
  }
  function closeBeforeNavigation() {
    closeForNavigation=true;
    workedObserver?.disconnect();
    dialog.close();
  }

  // At a stepper boundary allow the normal original navigation to continue
  // to the next question/phase, closing only the enlargement.
  document.addEventListener("click",event=>{
    if (!dockedOpen()) return;
    const control=event.target.closest?.("#previous, #advance");
    if (control) {
      const direction=control.id==="previous"?-1:1;
      if (!workedSource?.lessonStepper?.canStep(direction)) closeBeforeNavigation();
    } else if (event.target.closest?.(".navwrap [data-page], .navwrap a")) closeBeforeNavigation();
  },true);

  function isExamLesson() {
    return /^\/lessons\/(?:j277|h446)\/lesson-\d{3}(?:\/|\.html|$)/i.test(location.pathname);
  }
  // Clicker presentation button: only existing visible image zoom targets.
  function currentVisual() {
    const page=document.querySelector(".page.active");
    if (!page) return null;
    let best=null, bestArea=0;
    for (const target of page.querySelectorAll(selector)) {
      if (target.hasAttribute("data-classroom-code-zoom")) continue;
      const image=target.matches("svg, img")?target:target.querySelector("svg, img");
      if (!image || image.matches("[aria-hidden='true'], .icon, .iconimg, .lucide, [data-icon]") ||
          image.closest("[hidden], [aria-hidden='true'], [data-no-zoom], [data-interactive], [data-flowchart-code], .rhsc-visual-zoom")) continue;
      let visible=true;
      for (let node=image;node;node=node.parentElement) {
        const style=getComputedStyle(node);
        if (style.display==="none" || style.visibility!=="visible" || Number(style.opacity)===0) {visible=false;break;}
        if (node.tagName.toLowerCase()==="details" && !node.open) {visible=false;break;}
        if (node===page) break;
      }
      if (!visible || !image.getClientRects().length) continue;
      const r=image.getBoundingClientRect();
      const w=Math.min(r.right,window.innerWidth)-Math.max(r.left,0);
      const h=Math.min(r.bottom,window.innerHeight)-Math.max(r.top,0);
      if (w<32 || h<32) continue;
      const area=w*h;
      if (area>bestArea) {best=target;bestArea=area;}
    }
    return best;
  }

  document.addEventListener("keydown",event=>{
    if (!isExamLesson() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const target=event.target;
    if (target.isContentEditable || target.closest?.("input,textarea,select,[contenteditable]:not([contenteditable='false']),[role='textbox'],.monaco-editor,.ace_editor,.CodeMirror,.cm-editor")) return;
    // Presentation remotes can send F5, Shift+F5 or Escape. Z provides
    // a normal browser key for testing without a physical remote.
    const key=event.key.toLowerCase();
    if (!["f5","escape","z"].includes(key) || document.querySelector("dialog[open]:not(.rhsc-visual-zoom)")) return;
    if (key==="escape" && event.shiftKey) return;
    const visual=dialog?.open?null:currentVisual();
    // Preserve normal Escape/Z when nothing is available to enlarge.
    if (!dialog?.open && !visual && key!=="f5") return;
    event.preventDefault();event.stopImmediatePropagation();
    if (event.repeat) return;
    if (dialog?.open) {dialog.close();return;}
    if (visual) enlarge(visual);
  },true);

  document.addEventListener("keydown",event=>{
    if (!dockedOpen()) return;
    if (event.key==="Escape") {
      event.preventDefault();event.stopImmediatePropagation();dialog.close();return;
    }
    const classroom=isExamLesson();
    const key=event.key.toLowerCase();
    const letter=classroom&&["n","p"].includes(key);
    if (event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||(event.shiftKey&&!letter)||event.isComposing) return;
    const direction=["ArrowLeft","PageUp"].includes(event.key)||(letter&&key==="p")?-1:
      ["ArrowRight","PageDown"].includes(event.key)||(letter&&key==="n")?1:0;
    if (!direction || event.target.isContentEditable || event.target.closest?.("input,textarea,select,[contenteditable]:not([contenteditable='false']),[role='textbox'],[role='combobox'],[role='slider'],[role='spinbutton'],[role='listbox'],[role='tablist'],[role='menu'],[role='grid'],.monaco-editor,.CodeMirror,.cm-editor")) return;
    event.preventDefault();event.stopImmediatePropagation();
    if (classroom&&event.repeat) return;
    document.getElementById(direction<0?"previous":"advance")?.click();
  },true);
  window.addEventListener("resize",()=>{
    if (!dockedOpen()) return;
    const bounds=dockBounds();
    if (bounds) positionDock(bounds); else dialog.close();
  });

  function enlarge(figure) {
    const code = figure.hasAttribute("data-classroom-code-zoom");
    const image = code ? figure : figure.matches("svg, img") ? figure : figure.querySelector("svg, img");
    if (!image) return;
    if (image.matches("svg")) prepareDynamicTeachingSvg(image);
    const modal = ensureDialog();
    if (modal.open) return;
    opener = figure;
    returnScope = image.closest(".lesson-stepper, .worked-pilot, .donow-review-answer, .page");
    workedSource = code ? null : workedPanelFor(figure,image);
    if (workedSource) {
      modal.classList.add("rhsc-worked-mode");
      modal.querySelector(".rhsc-visual-zoom-toolbar strong").textContent = "Worked answer";
      modal.setAttribute("aria-label","Enlarged worked answer");
      refreshWorked();
      openViewer(modal);
      return;
    }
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
    openViewer(modal);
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
  const initialise = () => {
    enhanceTeachingFigures();
    installDynamicTeachingZoom();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialise, {once:true});
  } else {
    initialise();
  }
})();
