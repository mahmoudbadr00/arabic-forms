import { generalMessage, mapFieldErrors } from "../utils/fieldErrors";

const names = ["fullName", "email", "files"];

it("maps exact, snake_case, indexed and renamed keys", () => {
  const mapped = mapFieldErrors(
    { full_name: ["short"], "files.0": ["big"], "files.1": ["wrong type"], mail: "taken" },
    names,
    { mail: "email" },
  );
  expect(mapped).toEqual({
    fields: { fullName: "short", files: "big wrong type", email: "taken" },
    unmapped: [],
  });
});

it("never drops a message", () => {
  const failure = { message: "Validation failed.", errors: { email: ["taken"], quota: ["limit reached"] } };
  const mapped = mapFieldErrors(failure.errors, names);
  expect(mapped.unmapped).toEqual(["limit reached"]);
  expect(generalMessage(failure, mapped)).toBe("limit reached");
});

it("stays silent when the fields already say it all", () => {
  const failure = { message: "Validation failed.", errors: { email: ["taken"] } };
  expect(generalMessage(failure, mapFieldErrors(failure.errors, names))).toBeNull();
  expect(generalMessage({ message: "Server error" }, mapFieldErrors(undefined, names))).toBe("Server error");
});
