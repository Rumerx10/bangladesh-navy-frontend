import { toast } from "react-toastify";

/**
 * Copies text to the clipboard and says whether it worked.
 *
 * `navigator.clipboard` only exists on https and localhost, so on a site
 * served over plain http it is undefined. There the browser's older copy
 * command does the job: the `copy` event is answered with our text, which
 * leaves the visitor's selection and focus alone.
 */
export const copyText = async (text: string): Promise<boolean> => {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission refused: try the older way.
    }
  }

  let copied = false;
  const onCopy = (event: ClipboardEvent) => {
    if (!event.clipboardData) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    event.clipboardData.setData("text/plain", text);
    copied = true;
  };
  document.addEventListener("copy", onCopy, true);
  try {
    document.execCommand("copy");
  } catch {
    copied = false;
  } finally {
    document.removeEventListener("copy", onCopy, true);
  }
  return copied;
};

/** Opens the device's share sheet, or copies the link where there isn't one. */
export const shareLink = async ({
  title,
  url,
}: {
  title: string;
  url: string;
}) => {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (error) {
      // The visitor closed the sheet: nothing more to do.
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  if (await copyText(url)) toast.success("Link copied");
  else toast.error("Couldn't copy the link. Copy it from the address bar.");
};
