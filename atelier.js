// Original card drawings come from the same dimensions used in the iOS samples.
// Inputs stay as text nodes. They never become markup, URLs, or stored values.
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const cards = {
    sunburst: ["Sunburst", "One pair", "2 × 3", [13.97, 36.83], 30.48],
    herbarium: ["Herbarium", "Studs", "2 × 2", [13.97, 36.83], 20.32],
    midnight: ["Midnight", "Two pairs", "2 × 3", [13.97, 36.83], 30.48],
    riviera: ["Riviera", "Necklace", "2½ × 3½"],
    studio: ["Studio", "Hang tag", "1½ × 2½"]
  };
  const options = document.querySelector(".options");
  const buttons = [...document.querySelectorAll(".swatches button")];
  const proof = $("proof"), toggle = $("try"), shop = $("name"), price = $("price");
  let current = "sunburst", edited = false, jewel = true;
  let svg, labels, width, height, example, jewelry;
  const NS = "http://www.w3.org/2000/svg";
  function node(parent, name, attrs = {}) {
    const el = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    parent.appendChild(el);
    return el;
  }
  function gradient(defs, id, stops) {
    const grad = node(defs, "linearGradient", {id, x1:"0%", x2:"90%", y1:"0%", y2:"96%"});
    stops.forEach((color, index) => node(grad, "stop", {
      offset: index / (stops.length - 1), "stop-color": color
    }));
  }
  function addJewels() {
    const defs = node(svg, "defs");
    gradient(defs, "pm-gold", ["#fff1aa", "#b06722", "#ffe3a1", "#8a4521"]);
    gradient(defs, "pm-green", ["#82c2b0", "#167362", "#12443f", "#3d867d"]);
    gradient(defs, "pm-amber", ["#ffd092", "#c74b27", "#95261e", "#d66037"]);
    gradient(defs, "pm-stone", ["#fff8f5", "#fce9d4", "#d39c68", "#f1c38a"]);
    const gold = "url(#pm-gold)";
    const group = node(svg, "g", {class:"jewel", "aria-hidden":"true"});
    const dot = (p, cx, cy, r, fill) => node(p,"circle",{cx,cy,r,fill});
    const line = (p, d, color, weight) => node(p,"path",{
      d, fill:"none", stroke:color, "stroke-width":weight, "stroke-linecap":"round"
    });
    if (current === "studio") {
      line(group,"M19.05 5.5Q26 -10 31 -4M19.05 5.5Q12 -5 13 -10","#c88458",.85);
      dot(group,19.05,5.5,1,gold);
    } else if (current === "riviera") {
      const curve = "M7 30.226Q13 46 31.75 49Q50.5 46 56.5 30.226";
      line(group,curve,"#916024",.52);
      line(group,curve,"#f3bf57",.28).setAttribute("stroke-dasharray",".3 .45");
      node(group,"ellipse",{cx:31.75, cy:50, rx:1.35, ry:1.75, fill:"none", stroke:gold, "stroke-width":.67});
      dot(group,31.75,55.6,5.35,gold);
      dot(group,31.75,55.6,4.78,"url(#pm-green)");
      line(group,"M29 54Q29.6 52.3 31.8 52","#b9e3d2",.52);
      dot(group,33,56.3,1,"#dec291");
    } else {
      const [, , , points, y] = cards[current];
      for (const x of points) {
        const parent = node(group,"g",{transform:"translate("+x+" "+y+")"});
        if (current === "sunburst") {
          dot(parent,0,0,2.55,gold);
          dot(parent,0,0,1.97,"url(#pm-amber)");
          dot(parent,-.65,-.76,.5,"#f7bb91");
          node(parent,"ellipse",{cx:0,cy:3.1,rx:1.1,ry:1.98,fill:"none",stroke:gold,"stroke-width":.63});
          const d="M0 4.35C-1 4.35 -5.5 10.75 -5.5 14A5.5 5.8 0 1 0 5.5 14C5.5 10.75 1 4.35 0 4.35Z";
          node(parent,"path",{d,fill:"url(#pm-green)",stroke:gold,"stroke-width":.65});
          line(parent,"M-3.65 13.3Q-3.4 11 -1.08 8","#a4d4b0",.53);
          line(parent,"M-2.7 17.1Q0 18.7 2.7 17.1","#3b8372",.35);
        } else if (current === "herbarium") {
          for (let i=0;i<8;i++) {
            node(parent,"ellipse",{cx:0, cy:-2.8, rx:1.45, ry:2.34, transform:"rotate("+45*i+")",
              fill:"url(#pm-stone)",stroke:gold,"stroke-width":.2});
          }
          dot(parent,0,0,1.85,gold);
          dot(parent,0,0,1.23,"url(#pm-green)");
        } else {
          dot(parent,0,0,1.4,gold);
          node(parent, "path", {d:"M0 0A5 5 0 1 0 5 8A5.2 5.2 0 0 1 0 0", fill:gold});
          node(parent, "path",{d:"M0 13.5L1 16.9 4.2 18 1 19.1 0 22.5 -1 19.1 -4.2 18 -1 16.9Z",fill:gold});
          dot(parent,0,18,1.35,"url(#pm-amber)");
        }
      }
    }
    return group;
  }
  function renderText(el, value, space) {
    el.textContent = value;
    const normal = +el.dataset.original;
    el.setAttribute("font-size", normal);
    const size = el.getComputedTextLength() || 1;
    const fit = Math.min(normal, normal * space / size);
    el.setAttribute("font-size", fit);
    return fit >= 2.2;
  }
  function render() {
    const show = $("extras").checked;
    const a = renderText(labels[0], shop.value.trim(), width - 6);
    const b = renderText(labels[4], price.value.trim(), width * (show ? .41 : .8));
    for (const index of [1,2,3]) labels[index].setAttribute("visibility",show ? "visible" : "hidden");
    $("fit").hidden = a && b;
    $("print").disabled = !(a && b);
    toggle.setAttribute("aria-pressed", String(jewel));
    toggle.textContent = jewel ? "Hide jewelry" : "Show jewelry";
    if (current === "studio") toggle.textContent = jewel ? "Hide string" : "Show string";
    jewelry.setAttribute("visibility",jewel ? "visible" : "hidden");
  }
  function select(slug) {
    if (!Object.hasOwn(cards,slug) || !Object.hasOwn(artwork,slug)) return;
    current = slug;
    const [name,kind,size] = cards[slug];
    const doc = new DOMParser().parseFromString(artwork[slug],"image/svg+xml");
    svg = document.importNode(doc.documentElement,true);
    if (svg.localName !== "svg") return;
    labels = [...svg.querySelectorAll("text")];
    for (const el of labels) el.dataset.original = el.getAttribute("font-size");
    example = labels[4].textContent;
    if (!edited) price.value = example;
    width = svg.viewBox.baseVal.width;
    height = svg.viewBox.baseVal.height;
    svg.querySelector("desc").textContent = "Sample card for "+kind.toLowerCase()+" with punch guides.";
    proof.dataset.style = slug;
    proof.replaceChildren(svg);
    jewelry = addJewels();
    const line = name+" · "+kind+" · "+size+" in";
    $("caption").textContent = line;
    $("measure").textContent = line + "  /  "+width.toFixed(1)+" × "+height.toFixed(1)+" mm";
    for (const b of buttons) b.setAttribute("aria-pressed",String(b.dataset.style===slug));
    render();
  }
  for (const b of buttons) b.addEventListener("click",()=>select(b.dataset.style));
  toggle.addEventListener("click",()=>{jewel=!jewel;render()});
  shop.addEventListener("input",render);
  price.addEventListener("input",()=>{edited=true;render()});
  $("extras").addEventListener("change",render);
  $("print").addEventListener("click",()=>window.print());
  $("reset").addEventListener("click",()=>{
    shop.value=shop.defaultValue;
    $("extras").checked=true;
    edited=false; jewel=true; select("sunburst");
  });
  if (typeof artwork !== "undefined") {
    select(current);
    toggle.hidden=options.hidden=false;
    if (document.fonts) document.fonts.ready.then(render);
  }
})();
