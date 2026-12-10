import { AppError } from "../../src/utils/app-error.js";

const send = vi.hoisted(() => vi.fn());

vi.mock("resend", () => ({
  Resend: vi.fn(function () {
    return { emails: { send } };
  }),
}));

const { default: sendEmail } = await import("../../src/lib/email/send-email.js");

const email = { to: "user@example.com", subject: "Hi", html: "<p>Hi</p>", text: "Hi" };

describe("sendEmail", () => {
  it("sends through Resend from the configured address", async () => {
    send.mockResolvedValue({ data: { id: "email-1" }, error: null });

    await expect(sendEmail(email)).resolves.toEqual({ data: { id: "email-1" }, error: null });
    expect(send).toHaveBeenCalledWith({ ...email, from: expect.any(String) });
  });

  it("throws when Resend returns an error", async () => {
    send.mockResolvedValue({ data: null, error: { name: "validation_error", message: "Domain not verified" } });

    const error = await sendEmail(email).catch((e) => e);

    expect(error).toBeInstanceOf(AppError);
    expect(error.errorCode).toBe("EMAIL_SEND_FAILED");
  });

  it("throws when the request itself fails", async () => {
    send.mockRejectedValue(new Error("network down"));

    await expect(sendEmail(email)).rejects.toMatchObject({ errorCode: "EMAIL_SEND_FAILED" });
  });
});
