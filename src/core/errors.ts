export interface ErrorDescription {
  title: string;
  message: string;
  details: string;
}

/**
 * An error whose user-facing wording is already decided. The UI shows
 * `message`; `title` names the problem and `details` is folded behind a
 * disclosure for bug reports.
 */
export class PdfUserError extends Error {
  readonly title: string;
  readonly details: string;

  constructor(title: string, message: string, details = "") {
    super(message);
    this.name = "PdfUserError";
    this.title = title;
    this.details = details;
  }
}

function errorDetails(error: unknown): string {
  if (error instanceof Error) {
    return [error.name, error.message, error.stack].filter(Boolean).join("\n\n");
  }
  return String(error);
}

/**
 * Translate PDF.js and runtime failures into short, actionable copy. The raw
 * text is kept for the "Technical details" disclosure.
 */
export function describeError(error: unknown): ErrorDescription {
  if (error instanceof PdfUserError) {
    return {
      title: error.title,
      message: error.message,
      details: error.details || errorDetails(error),
    };
  }

  const name = error instanceof Error ? error.name : "";
  const message = error instanceof Error ? error.message : String(error);
  const details = errorDetails(error);

  if (name === "PasswordException" || /password/i.test(message)) {
    return {
      title: "This PDF is password-protected.",
      message: "Remove the password and try again.",
      details,
    };
  }

  if (name === "InvalidPDFException" || /invalid pdf/i.test(message)) {
    return {
      title: "The PDF could not be read.",
      message: "It may be damaged or incomplete.",
      details,
    };
  }

  if (name === "MissingPDFException") {
    return {
      title: "The PDF could not be opened.",
      message: "The file looks empty or unavailable. Try choosing it again.",
      details,
    };
  }

  return {
    title: "Something went wrong.",
    message:
      "The PDF could not be cleaned. Try another file, or check the technical details below.",
    details,
  };
}
