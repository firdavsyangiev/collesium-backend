import { LoginInput, MemberInput } from "../types/member";
import AppError from "./app-error";

const phonePattern = /^[+0-9()\s-]{7,24}$/;

export function validateSignupInput(input: unknown): MemberInput {
  const candidate = (input ?? {}) as Partial<MemberInput>;
  const memberNick = String(candidate.memberNick ?? "").trim();
  const memberPhone = String(candidate.memberPhone ?? "").trim();
  const memberPassword = typeof candidate.memberPassword === "string"
    ? candidate.memberPassword
    : "";

  if (memberNick.length < 2 || memberNick.length > 40)
    throw new AppError(400, "Member nickname must be between 2 and 40 characters");
  if (!phonePattern.test(memberPhone))
    throw new AppError(400, "Enter a valid member phone number");
  if (memberPassword.length < 8 || memberPassword.length > 72)
    throw new AppError(400, "Member password must be between 8 and 72 characters");

  return { memberNick, memberPhone, memberPassword };
}

export function validateLoginInput(input: unknown): LoginInput {
  const candidate = (input ?? {}) as Partial<LoginInput>;
  const memberPhone = String(candidate.memberPhone ?? "").trim();
  const memberPassword = typeof candidate.memberPassword === "string"
    ? candidate.memberPassword
    : "";

  if (!phonePattern.test(memberPhone))
    throw new AppError(400, "Enter a valid member phone number");
  if (!memberPassword || memberPassword.length > 72)
    throw new AppError(400, "Member password is required");

  return { memberPhone, memberPassword };
}
