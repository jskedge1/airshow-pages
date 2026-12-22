// backend/care.web.js
// Age and parent checks, called by the page code of /my-profile and /site-admin. The rules are in backend/care-core.js.
import { Permissions, webMethod } from "wix-web-module";
import { currentMember } from "wix-members-backend";
import { getTeamAdmin, setVolunteer } from "backend/team.web";
import { askParent, careFail, careTick, careView, parentAnswers, parentSees, rowsFor, sayAge, volunteerStop } from "backend/care-core";

async function wrap(fn) {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (!e || !e.careMessage) console.error("Age and parent check", e);
    return { ok: false, error: (e && e.careMessage) || "Something went wrong. Please try again in a moment." };
  }
}

async function requireMember() {
  let m = null;
  try {
    m = await currentMember.getMember({ fieldsets: ["FULL"] });
  } catch (e) {
    m = null;
  }
  if (!m) careFail("Please log in first.");
  return m;
}

export const getMyCare = webMethod(Permissions.Anyone, () => wrap(async () => {
  const m = await requireMember();
  await careTick();
  return careView((await rowsFor([m._id]))[m._id]);
}));

export const sayMyAge = webMethod(Permissions.Anyone, (input) => wrap(async () => sayAge((await requireMember())._id, input && input.says)));

export const askMyParent = webMethod(Permissions.Anyone, (input) => wrap(async () => askParent(await requireMember(), input)));

// The parent has no account. The long private link in their email is what lets them in.
export const seeParentLink = webMethod(Permissions.Anyone, (input) => wrap(async () => parentSees(input && input.link)));

export const answerParentLink = webMethod(Permissions.Anyone, (input) => wrap(async () => parentAnswers(input && input.link, input && input.answer, input && input.adult)));

// The admin's volunteer switch. The admin check comes first, so nobody else can use it to find out who is under 18.
export const setVolunteerSafely = webMethod(Permissions.Anyone, async (input) => {
  const i = input || {};
  const team = await getTeamAdmin();
  if (!team.ok) return team;
  if (i.a === "on") {
    const vol = team.data.vols[String(i.id || "")] || {};
    const stop = await volunteerStop(String(i.id || "").slice(0, 60), vol.first || vol.name || "this volunteer");
    if (stop) return { ok: false, error: stop };
  }
  return setVolunteer(i);
});
