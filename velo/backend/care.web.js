// backend/care.web.js
// Age and parent checks, called by the page code of /my-profile. The rules are in backend/care-core.js.
import { Permissions, webMethod } from "wix-web-module";
import { currentMember } from "wix-members-backend";
import { askParent, careFail, careView, parentAnswers, parentSees, rowsFor, sayAge } from "backend/care-core";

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
  return careView((await rowsFor([m._id]))[m._id]);
}));

export const sayMyAge = webMethod(Permissions.Anyone, (input) => wrap(async () => sayAge((await requireMember())._id, input && input.says)));

export const askMyParent = webMethod(Permissions.Anyone, (input) => wrap(async () => askParent(await requireMember(), input)));

// The parent has no account. The long private link in their email is what lets them in.
export const seeParentLink = webMethod(Permissions.Anyone, (input) => wrap(async () => parentSees(input && input.link)));

export const answerParentLink = webMethod(Permissions.Anyone, (input) => wrap(async () => parentAnswers(input && input.link, input && input.answer, input && input.adult)));
