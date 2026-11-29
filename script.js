// Add your links here. A button appears once its link is filled in.
const LINKS = {
  discord: "https://discord.gg/hdXGSjEYh7",
  github: ""
};

document.querySelectorAll("[data-link]").forEach(a => {
  const url = LINKS[a.dataset.link];
  if (url) { a.href = url; a.hidden = false; }
});

// Each call: where, type, urgency, dispatch line, then [your choice, what happens].
// Keys must match the data-call buttons in index.html.
const CALLS = {
  stop: { place: "Ocean Beach", type: "Traffic stop", urgent: false,
    says: "Convertible just ran a red light outside the Ocean View Hotel. Stop it when you're ready.",
    choices: [
      ["Run the plate first", "The registration is expired. You now know that before you walk up to the car."],
      ["Walk up and talk", "The driver is polite but nervous, and can't find a license."],
      ["Order the driver out", "A crowd starts filming. You'd better have a reason."]] },
  chase: { place: "Downtown Vice City", type: "Vehicle pursuit", urgent: true,
    says: "Suspect vehicle fleeing at high speed past Alpha Sports, heading for Port Vice City. Units, respond.",
    choices: [
      ["Stay close", "You keep sight of the car, but traffic is getting heavier."],
      ["Call for backup", "A second unit moves to block the road ahead."],
      ["Back off", "You lose visual. Dispatch has the plate, so the search goes on."]] },
  robbery: { place: "Little Cuba", type: "Store robbery", urgent: true,
    says: "Silent alarm at the Little Cuba Souvenir Store. Suspect may still be inside.",
    choices: [
      ["Arrive quietly", "The suspect hasn't noticed you. You have time to cover the door."],
      ["Use the siren", "The suspect bolts out the back. You're now on a foot chase."],
      ["Wait for backup", "Your partner unit arrives and you take both exits."]] },
  marine: { place: "Leonida Keys", type: "Getaway boat", urgent: true,
    says: "Clerk at the 24/7 in Key Lento says a man grabbed cash and took off in a speedboat. Marine unit, respond.",
    choices: [
      ["Hail the driver", "The boat slows and pulls alongside. The driver matches the clerk's description."],
      ["Check the registration", "The hull number belongs to a boat reported stolen."],
      ["Move to intercept", "The driver opens the throttle. The chase is on the water."]] },
  airboat: { place: "Grassrivers", type: "Missing airboat", urgent: true,
    says: "Airboat tour is two hours overdue. It left from near the Grassrivers Visitor Center, and the radio has gone quiet.",
    choices: [
      ["Search by airboat", "You find a fresh trail through the grass and follow it."],
      ["Request air support", "A helicopter starts sweeping the area from above."],
      ["Question the tour operator", "You learn the usual route, which narrows the search."]] },
  racing: { place: "Port Gellhorn", type: "Street racing", urgent: false,
    says: "Caller reports cars racing outside the Starlet Motel. Crowd is gathering.",
    choices: [
      ["Watch and record plates", "You identify two drivers without starting a chase."],
      ["Move in with lights on", "The crowd scatters. Pick which car to follow."],
      ["Block the exit", "With backup in place, one racer has nowhere to go."]] },
  refinery: { place: "Ambrosia", type: "Trespasser", urgent: false,
    says: "Security at the Allied Crystal sugar refinery reports someone inside the fence.",
    choices: [
      ["Meet security first", "The guard points you to a cut section of fence."],
      ["Search on foot", "You find someone carrying a bag of copper wire."],
      ["Circle the perimeter", "You spot a parked truck waiting with its lights off."]] },
  hiker: { place: "Mount Kalaga", type: "Lost hiker", urgent: true,
    says: "Hiker last seen at Taco Bomb in West Kalaga hasn't come back from Mount Kalaga National Park. Light is fading.",
    choices: [
      ["Follow the trail", "You find a dropped water bottle past the second marker."],
      ["Sound the siren", "A faint shout answers from down the slope."],
      ["Set up a search team", "More units arrive and split the area between them."]] }
};

const buttons = document.querySelectorAll("[data-call]");
const el = id => document.getElementById(id);

function show(key) {
  const call = CALLS[key];
  buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.call === key)));
  el("type").textContent = call.type;
  el("priority").textContent = call.urgent ? "Lights and siren" : "Routine";
  el("priority").classList.toggle("urgent", call.urgent);
  el("place").textContent = call.place;
  el("says").textContent = `"${call.says}"`;
  el("result").textContent = "";
  el("choices").replaceChildren(...call.choices.map(([label, outcome]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      [...el("choices").children].forEach(c => c.setAttribute("aria-pressed", String(c === b)));
      el("result").textContent = outcome;
    });
    return b;
  }));
}

buttons.forEach(b => b.addEventListener("click", () => show(b.dataset.call)));
show("stop");

// Downloads come from downloads.json. Nothing shows until "enabled" is true
// and at least one file has a name and a working web address.
function make(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function isWebLink(url) {
  if (typeof url !== "string" || !url.trim()) return false;
  try { return ["http:", "https:", "file:"].includes(new URL(url, location.href).protocol); }
  catch { return false; }
}

function showDownloads(data) {
  if (!data || data.enabled !== true || !Array.isArray(data.files)) return;
  const files = data.files.filter(f => f && f.name && isWebLink(f.url));
  if (!files.length) return;

  el("download-list").replaceChildren(...files.map(f => {
    const item = make("li");
    const info = make("div");
    info.append(make("h3", f.version ? `${f.name} ${f.version}` : f.name));
    const facts = [f.date && `Released: ${f.date}`, f.size && `Size: ${f.size}`,
      f.requirements && `Requires: ${f.requirements}`].filter(Boolean);
    facts.forEach(text => info.append(make("p", text)));
    if (Array.isArray(f.notes) && f.notes.length) {
      const notes = make("ul", "", "notes");
      f.notes.forEach(n => notes.append(make("li", String(n))));
      info.append(notes);
    }
    const link = make("a", "Download", "btn");
    link.href = f.url;
    link.setAttribute("aria-label", `Download ${f.name} ${f.version || ""}`.trim());
    item.append(info, link);
    return item;
  }));

  ["download", "download-link", "hero-download"].forEach(id => el(id).hidden = false);
  el("hero-planned").classList.add("ghost");
  el("hero-note").textContent = "A police mod for GTA VI. Available to download now.";
  el("faq-download").textContent = "Yes. Get it from the Download section on this site. Don't trust copies posted elsewhere.";
  if (location.hash === "#download") el("download").scrollIntoView();
}

fetch("downloads.json", { cache: "no-store" })
  .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
  .then(showDownloads)
  .catch(err => console.warn("Downloads are hidden. Check downloads.json:", err.message));

// The roadmap comes from roadmap.json. To move on, change the "status" values.
const STATUS_LABELS = { done: "Done", current: "In progress", planned: "Planned", later: "Later" };

function statusOf(item) {
  const status = String(item.status || "").toLowerCase();
  return Object.hasOwn(STATUS_LABELS, status) ? status : "planned";
}

function showRoadmap(data) {
  const stages = data.stages.filter(s => s && s.title);
  if (!stages.length) throw new Error("no stages with a title");

  el("roadmap-list").replaceChildren(...stages.map(s => {
    const status = statusOf(s);
    const color = ["police", "fire"].includes(s.color) ? s.color : "more";
    const item = make("li", "", `${color} ${status}`);
    const card = make("div", "", "stage");
    const head = make("div", "", "stage-head");
    head.append(make("h3", s.title), make("span", s.label || STATUS_LABELS[status], "state"));
    card.append(head);
    if (s.summary) card.append(make("p", s.summary));
    if (Array.isArray(s.features) && s.features.length) {
      const list = make("ul");
      list.append(...s.features.map(f => make("li", String(f))));
      card.append(list);
    }
    const steps = Array.isArray(s.steps) ? s.steps.filter(x => x && x.name) : [];
    if (steps.length) {
      const list = make("ol", "", "steps");
      list.append(...steps.map(step => {
        const state = statusOf(step);
        const row = make("li", "", state);
        row.append(make("strong", step.name), make("span", STATUS_LABELS[state], "step-state"));
        if (step.text) row.append(make("p", step.text));
        return row;
      }));
      card.append(make("h4", "Steps to release"), list);
    }
    item.append(card);
    return item;
  }));
  if (location.hash === "#roadmap") el("roadmap").scrollIntoView();
}

fetch("roadmap.json", { cache: "no-store" })
  .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
  // Drop whole-line // comments, which plain JSON doesn't allow.
  .then(text => showRoadmap(JSON.parse(text.replace(/^\s*\/\/.*$/gm, ""))))
  .catch(err => {
    el("roadmap-error").hidden = false;
    console.warn("Check roadmap.json:", err.message);
  });
