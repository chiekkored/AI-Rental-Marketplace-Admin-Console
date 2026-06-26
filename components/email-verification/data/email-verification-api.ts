export type EmailVerificationStatus =
  | "verifying"
  | "success"
  | "missing-token"
  | "missing-config"
  | "expired"
  | "invalid"
  | "consumed"
  | "email-mismatch"
  | "network-error";

type VerifyEmailResponse = {
  code?: string;
  success?: boolean;
};

const endpoint = process.env.NEXT_PUBLIC_EMAIL_VERIFICATION_ENDPOINT || "";

export function hasEmailVerificationEndpoint() {
  return endpoint.trim().length > 0;
}

export async function verifyEmailToken({
  signal,
  token,
}: {
  signal: AbortSignal;
  token: string;
}): Promise<EmailVerificationStatus> {
  const response = await fetch(endpoint, {
    body: JSON.stringify({ token }),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
    signal,
  });

  const payload = await readVerificationResponse(response);
  if (response.ok && payload.success === true) return "success";

  return verificationStatusFromCode(payload.code);
}

async function readVerificationResponse(
  response: Response,
): Promise<VerifyEmailResponse> {
  try {
    return (await response.json()) as VerifyEmailResponse;
  } catch {
    return {};
  }
}

function verificationStatusFromCode(
  code: string | undefined,
): EmailVerificationStatus {
  switch (code) {
    case "expired":
      return "expired";
    case "consumed":
      return "consumed";
    case "email_mismatch":
      return "email-mismatch";
    case "invalid":
    default:
      return "invalid";
  }
}
