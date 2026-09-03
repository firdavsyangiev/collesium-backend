import assert from "node:assert/strict";
import test from "node:test";
import AppError from "../src/utils/app-error";
import { validateLoginInput, validateSignupInput } from "../src/utils/validate-auth-input";
import validateContactInput from "../src/utils/validate-contact-input";
import validateOrderInput from "../src/utils/validate-order-input";

function expectBadRequest(action: () => unknown, message: RegExp) {
  assert.throws(action, (error: unknown) => {
    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 400);
    assert.match(error.message, message);
    return true;
  });
}

test("signup trims valid member data", () => {
  assert.deepEqual(
    validateSignupInput({ memberNick: "  Titan  ", memberPhone: " +82 10-1234-5678 ", memberPassword: "strong-pass" }),
    { memberNick: "Titan", memberPhone: "+82 10-1234-5678", memberPassword: "strong-pass" },
  );
});

test("signup rejects short passwords", () => {
  expectBadRequest(
    () => validateSignupInput({ memberNick: "Titan", memberPhone: "+821012345678", memberPassword: "short" }),
    /password/i,
  );
});

test("signup rejects overlong nicknames", () => {
  expectBadRequest(
    () => validateSignupInput({ memberNick: "x".repeat(41), memberPhone: "+821012345678", memberPassword: "strong-pass" }),
    /nickname/i,
  );
});

test("login rejects malformed phone numbers", () => {
  expectBadRequest(
    () => validateLoginInput({ memberPhone: "not-a-phone", memberPassword: "strong-pass" }),
    /phone/i,
  );
});

test("contact input is normalized", () => {
  assert.deepEqual(
    validateContactInput({ name: "  Ray  ", email: " RAY@EXAMPLE.COM ", message: "  Please help with my order.  " }),
    { name: "Ray", email: "ray@example.com", message: "Please help with my order." },
  );
});

test("contact rejects invalid email", () => {
  expectBadRequest(
    () => validateContactInput({ name: "Ray", email: "invalid", message: "A valid support message" }),
    /email/i,
  );
});

test("order delivery data is normalized", () => {
  assert.deepEqual(
    validateOrderInput({
      items: [{ productId: "507f1f77bcf86cd799439011", itemQuantity: 1 }],
      recipientName: "  Ray Park  ",
      recipientPhone: " +82 10-1111-2222 ",
      deliveryAddress: "  100 Titan Street, Seoul  ",
    }),
    {
      items: [{ productId: "507f1f77bcf86cd799439011", itemQuantity: 1 }],
      recipientName: "Ray Park",
      recipientPhone: "+82 10-1111-2222",
      deliveryAddress: "100 Titan Street, Seoul",
    },
  );
});

test("order rejects a missing delivery address", () => {
  expectBadRequest(
    () => validateOrderInput({ items: [{}], recipientName: "Ray", recipientPhone: "+821011112222" }),
    /address/i,
  );
});
