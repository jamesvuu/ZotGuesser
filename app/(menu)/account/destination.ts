export function accountDestination(value: unknown) {
  return typeof value === "string" && /^\/parties(?:\?code=\d{6})?$/.test(value)
    ? value
    : "/account";
}
