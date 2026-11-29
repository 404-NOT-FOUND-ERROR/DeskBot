import { appearances, residents } from "./story-settings.mjs";
import { sceneDayLabel } from "./scene-clock.mjs";
import { vehicleKinds } from "./region-layouts.mjs";
import { places, routes } from "./world.mjs";

const make = (tag, copy, className) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (copy) element.textContent = copy;
  return element;
};

function action(copy, className, handler) {
  const button = make("button", copy, className);
  button.type = "button";
  button.addEventListener("click", handler);
  return button;
}

function quoted(actorId, line) {
  const speaker = residents[actorId];
  const quote = make("blockquote", null, "voice");
  quote.dataset.tone = speaker.color;
  quote.append(make("small", speaker.name), make("p", "“" + line + "”"));
  return quote;
}

function sceneContext(frame, detail) {
  const place = places[frame.place];
  const practice = frame.practice && place.practices[frame.practice];
  return make("p", [place.name, detail, practice?.label].filter(Boolean).join(" · "), "context-line");
}

function moment(panel, frame, content) {
  panel.append(sceneContext(frame, frame.time));
  panel.append(make("h2", content.title), make("p", content.note, "note"), quoted(frame.actor, content.line));
}

function travelNotes(panel, frame) {
  const { trip, parcel } = frame;
  if (trip?.status === "postponed") {
    const route = routes[trip.route];
    const nextDay = trip.recheck.dayOffset - frame.dayOffset;
    const vehicle = vehicleKinds[route.vehicle].name;
    panel.append(make("p", vehicle + "今天歇一班 · " + sceneDayLabel(nextDay) + " " + trip.recheck.time + " 再看路况", "journey"));
  }
  if (parcel) {
    const place = places[frame.place].name;
    const inVehicle = frame.ride && vehicleKinds[routes[frame.ride.route].vehicle].name;
    panel.append(make("p", {
      waiting: "包裹留在" + place,
      aboard: "包裹随" + inVehicle + "在路上",
      unloaded: "包裹已卸在" + place,
      received: place + "已签收包裹"
    }[parcel.state], "parcel-note"));
  }
}

export function createNotebook(panel, choose, reducedMotion) {
  const image = make("canvas");
  image.tabIndex = 0;
  image.setAttribute("role", "img");
  const fallback = make("p", "立体预览暂时不可用", "portrait-fallback");
  fallback.hidden = true;

  function storyNow(model) {
    const { story, frame, invitation, followed } = model;
    const followUp = invitation?.followUp;
    moment(panel, frame, followed ? followUp : story.today);
    travelNotes(panel, frame);

    const actions = make("div", null, "now-actions");
    actions.append(action(story.journal ? "翻翻这几天的手记" : "翻昨天的手记", "action", () => choose("tab", "journal")));
    if (story.wish) actions.append(action("看看喵呜的新念头", "inline-link", () => choose("tab", "wish")));
    panel.append(actions);

    if (!story.invitation) return;
    const invite = make("section", null, "invite");
    invite.append(make("h3", story.invitation.title));
    if (followed) {
      const back = action("回看刚才的对话", "secondary", () => choose("meet", false));
      back.dataset.key = "back-to-conversation";
      invite.append(back);
    } else {
      invite.append(make("p", story.invitation.opening, "note"));
      const choices = make("div", null, "choice-list");
      choices.setAttribute("role", "group");
      choices.setAttribute("aria-label", story.invitation.title);
      for (const option of story.invitation.options) {
        const button = action(option.label, "secondary", () => choose("invite", option.id));
        button.dataset.key = "invite-" + option.id;
        button.setAttribute("aria-pressed", String(invitation?.id === option.id));
        choices.append(button);
      }
      invite.append(choices);
      if (invitation) {
        invite.append(quoted(frame.actor, invitation.response), make("p", invitation.status, "choice-status"));
        if (followUp) {
          const button = action("晚些回来看看", "action", () => choose("meet", true));
          button.classList.add("follow-up");
          button.dataset.key = "open-follow-up";
          invite.append(button);
        }
      }
    }
    panel.append(invite);
  }

  function journal(model) {
    const { story, frame, journal: entries, journalEntry, frames } = model;
    panel.append(make("h2", story.journalLead ?? story.yesterdayLead));
    const days = new Map();
    for (const entry of entries) {
      const day = frames.get(entry.frame).dayOffset;
      if (!days.has(day)) days.set(day, []);
      days.get(day).push(entry);
    }
    if (days.size > 1) {
      const dayPicker = make("div", null, "journal-days");
      dayPicker.setAttribute("role", "group");
      dayPicker.setAttribute("aria-label", "手记日期");
      for (const [day, pages] of days) {
        const button = action(sceneDayLabel(day), "secondary", () => choose("entry", pages[0].frame));
        button.dataset.key = "day-" + day;
        button.setAttribute("aria-pressed", String(day === frame.dayOffset));
        dayPicker.append(button);
      }
      panel.append(dayPicker);
    }
    const timeline = make("ol", null, "journal-list");
    for (const entry of days.get(frame.dayOffset)) {
      const item = make("li");
      const button = action("", "timeline-select", () => choose("entry", entry.frame));
      button.dataset.key = "entry-" + entry.frame;
      button.setAttribute("aria-pressed", String(entry.frame === journalEntry.frame));
      const time = make("time", frames.get(entry.frame).time);
      time.dateTime = time.textContent;
      button.append(time, make("strong", entry.title));
      item.append(button);
      timeline.append(item);
    }
    const detail = make("article", null, "journal-entry");
    detail.append(sceneContext(frame, journalEntry.tag));
    if (frame.via) {
      const route = routes[frame.via];
      const from = route.from === frame.place ? route.to : route.from;
      detail.append(make("p", places[from].name + " → " + places[frame.place].name, "journey"));
    }
    if (frame.ride) {
      const route = routes[frame.ride.route];
      const destination = route.from === frame.place ? route.to : route.from;
      detail.append(make("p", vehicleKinds[route.vehicle].name + " · 去" + places[destination].name, "journey"));
      detail.append(action("在地图上看沿途", "inline-link", () => choose("find-ride")));
    }
    travelNotes(detail, frame);
    detail.append(make("p", journalEntry.note, "note"), quoted(frame.actor, journalEntry.line));
    panel.append(timeline, detail);
  }

  function aspiration(model) {
    const { story, frame, wishAnswer, reasonOpen, frames, journal } = model;
    const wish = story.wish;
    panel.append(make("p", sceneDayLabel(frame.dayOffset) + " · " + places[frame.place].name, "context-line"));
    panel.append(make("h2", wish.title), quoted(frame.actor, wish.line));
    const look = appearances[wish.appearance];
    const figure = make("figure", null, "preview-figure");
    const pair = make("div", null, "figure-pair");
    pair.dataset.appearance = wish.appearance;
    image.setAttribute("aria-label", "喵呜与" + look.label + "的立体预览。拖动或用左右方向键转动。");
    pair.append(image, fallback);
    const caption = make("figcaption", null, "figure-caption");
    caption.append(make("span", "熟悉的喵呜"), make("b", look.label + " · 想试的样子"));
    figure.append(pair, caption, make("p", wish.lookNote, "figure-note"));
    panel.append(figure);

    const details = make("details", null, "wish-reason");
    details.open = reasonOpen;
    details.addEventListener("toggle", () => {
      if (details.isConnected) choose("reason", details.open);
    });
    const related = make("ul", null, "wish-related");
    related.setAttribute("aria-label", "支持这份心愿的亲历记录");
    for (const id of wish.related) {
      const entry = journal.find(item => item.frame === id);
      const item = make("li");
      const copy = frames.get(id).time + " · " + entry.title;
      item.append(action(copy, "inline-link", () => choose("entry", id)));
      related.append(item);
    }
    details.append(make("summary", wish.reasonTitle), make("p", wish.reason, "note"), related);
    const options = make("div", null, "wish-actions");
    for (const [answer, label] of [["try", wish.accept], ["later", wish.defer]]) {
      const button = action(label, answer === "try" ? "action" : "secondary", () => choose("wish", answer));
      button.dataset.key = "wish-" + answer;
      button.setAttribute("aria-pressed", String(wishAnswer === answer));
      options.append(button);
    }
    panel.append(details, options);
    if (wishAnswer) panel.append(quoted(frame.actor, wishAnswer === "try" ? wish.acceptReply : wish.deferReply));
  }

  const pages = { now: storyNow, journal, wish: aspiration };
  let previous;
  let entrance;
  return {
    image,
    fallback,
    render(model, keepFocusKey = null) {
      entrance?.cancel();
      panel.replaceChildren();
      panel.setAttribute("aria-labelledby", "tab-" + model.tab);
      pages[model.tab](model);
      const changedPage = previous && (previous.story !== model.story || previous.tab !== model.tab);
      const changedMoment = previous && previous.frame !== model.frame;
      if (!reducedMotion.matches && (changedPage || changedMoment)) {
        const target = !changedPage && model.tab === "journal" ? panel.querySelector(".journal-entry") : panel;
        const styles = getComputedStyle(panel);
        entrance = target.animate([
          { opacity: 0.72, transform: "translateY(4px)" },
          { opacity: 1, transform: "translateY(0)" }
        ], {
          duration: Number.parseFloat(styles.getPropertyValue("--note-motion")),
          easing: styles.getPropertyValue("--ease").trim()
        });
      }
      previous = { story: model.story, tab: model.tab, frame: model.frame };
      if (keepFocusKey) {
        const active = [...panel.querySelectorAll("[data-key]")].find(item => item.dataset.key === keepFocusKey);
        active?.focus({ preventScroll: true });
      }
    }
  };
}
