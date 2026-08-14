export type PasswordRequirement = {
  label: string;
  met: boolean;
};

export type PasswordStrength = {
  score: number;
  label: "Very weak" | "Weak" | "Fair" | "Strong" | "Very strong";
  requirements: PasswordRequirement[];
  meetsPolicy: boolean;
};

export const PASSWORD_POLICY_MESSAGE = "Use at least 10 characters, including uppercase, lowercase, a number, and a symbol.";

export function evaluatePassword(password: string): PasswordStrength {
  const requirements: PasswordRequirement[] = [
    { label: "At least 10 characters", met: password.length >= 10 },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One number", met: /\d/.test(password) },
    { label: "One symbol", met: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = requirements.filter((requirement) => requirement.met).length;
  const label = ["Very weak", "Very weak", "Weak", "Fair", "Strong", "Very strong"][score] as PasswordStrength["label"];

  return {
    score,
    label,
    requirements,
    meetsPolicy: score === requirements.length,
  };
}

export function passwordMeetsPolicy(password: string) {
  return evaluatePassword(password).meetsPolicy;
}
