import { describe, expect, it } from "vitest";
import { describeError, PdfUserError } from "../src/core/errors";

it("keeps the wording of a known input error", () => {
  const description = describeError(
    new PdfUserError("That file is not a PDF.", "Choose a .pdf file.", "missing header"),
  );

  expect(description).toEqual({
    title: "That file is not a PDF.",
    message: "Choose a .pdf file.",
    details: "missing header",
  });
});

it("turns a PDF.js password exception into an actionable message", () => {
  const error = new Error("No password given");
  error.name = "PasswordException";
  const description = describeError(error);

  expect(description.title).toBe("This PDF is password-protected.");
  expect(description.message).toBe("Remove the password and try again.");
  expect(description.details).toContain("No password given");
});

it("turns an invalid PDF exception into a readable message", () => {
  const error = new Error("Invalid PDF structure");
  error.name = "InvalidPDFException";
  const description = describeError(error);

  expect(description.title).toBe("The PDF could not be read.");
  expect(description.message).toBe("It may be damaged or incomplete.");
});

it("keeps an unexpected failure's details for bug reports", () => {
  const description = describeError(new Error("worker exploded"));

  expect(description.title).toBe("Something went wrong.");
  expect(description.details).toContain("worker exploded");
});
