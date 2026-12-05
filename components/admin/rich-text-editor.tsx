"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { blogApiService } from "@/src/lib/api/services/blog-service";
import { apiFetch } from "@/src/lib/api/http-client";
import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { AVAILABLE_BLOG_IMAGES, sanitizeBlogHtml } from "@/src/lib/store/blog";
import {
  RichTextImagePanel,
  RichTextLinkPanel,
  RichTextToolbar,
  type ActivePanel,
} from "@/components/admin/rich-text-panels";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  sessionKey: string | number;
  uploadUrl?: string;
  minHeightClass?: string;
  ariaLabel?: string;
  hideImageOption?: boolean;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function RichTextEditor({
  value,
  onChange,
  sessionKey,
  uploadUrl,
  minHeightClass = "min-h-[300px] max-h-[480px]",
  ariaLabel = "Rich text content editor",
  hideImageOption = false,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [panel, setPanel] = useState<ActivePanel>("none");
  const [imageUrl, setImageUrl] = useState<string>(AVAILABLE_BLOG_IMAGES[0].value);
  const [imageAlt, setImageAlt] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [linkUrl, setLinkUrl] = useState("https://");
  const [linkLabel, setLinkLabel] = useState("");

  useEffect(() => {
    if (mode !== "visual" || !editorRef.current) return;
    editorRef.current.innerHTML = sanitizeBlogHtml(value) || "<p><br /></p>";
    // Sync DOM only on new editor session or mode switch back from HTML source
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey, mode]);

  function saveSelection() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !editorRef.current) return;
    const range = selection.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  }

  function restoreSelection() {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (!selection || !savedRangeRef.current) return;
    selection.removeAllRanges();
    selection.addRange(savedRangeRef.current);
  }

  function syncFromDom() {
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  }

  function runCommand(command: string, commandValue?: string) {
    if (mode !== "visual" || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, commandValue);
    syncFromDom();
  }

  function insertHtmlAtCursor(htmlSnippet: string) {
    if (mode === "html") {
      onChange(`${value}${value ? "\n" : ""}${htmlSnippet}`);
      return;
    }
    const el = editorRef.current;
    if (!el) return;

    restoreSelection();
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && el.contains(selection.anchorNode)) {
      if (!document.execCommand("insertHTML", false, htmlSnippet)) {
        el.insertAdjacentHTML("beforeend", htmlSnippet);
      }
    } else {
      el.insertAdjacentHTML("beforeend", htmlSnippet);
    }
    savedRangeRef.current = null;
    syncFromDom();
  }

  function openSubPanel(target: ActivePanel) {
    saveSelection();
    if (target === "link") {
      const selected = savedRangeRef.current?.toString().trim() ?? "";
      if (selected) setLinkLabel(selected);
    }
    setImageError("");
    setPanel((prev) => (prev === target ? "none" : target));
  }

  async function handleDetailImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageError("");
    setUploadingImage(true);
    try {
      let uploadedUrl: string;
      if (uploadUrl) {
        const formData = new FormData();
        formData.append("file", file);
        const headers = getAuthHeaders(false) as Record<string, string>;
        delete headers["Content-Type"];
        const response = await apiFetch(uploadUrl, { method: "POST", headers, body: formData });
        if (!response.ok) {
          const errPayload = (await response.json().catch(() => null)) as {
            error?: { message?: string };
          } | null;
          throw new Error(errPayload?.error?.message ?? "Image upload failed");
        }
        const payload = (await response.json().catch(() => null)) as {
          success?: boolean;
          data?: { url?: string };
          error?: { message?: string };
        } | null;
        if (!payload?.success || !payload.data?.url) {
          throw new Error(payload?.error?.message ?? "Image upload failed");
        }
        uploadedUrl = payload.data.url;
      } else {
        uploadedUrl = await blogApiService.uploadImage(file);
      }
      setImageUrl(uploadedUrl);
      if (!imageAlt) {
        setImageAlt(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim());
      }
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  }

  function handleInsertImage() {
    const cleanedUrl = imageUrl.trim();
    if (!cleanedUrl) {
      return setImageError("Please provide an image URL or upload an image.");
    }
    const safeSrc = escapeHtml(cleanedUrl);
    const safeAlt = escapeHtml(imageAlt.trim() || "Kala Qila journal detail");
    const captionHtml = imageCaption.trim()
      ? `<figcaption>${escapeHtml(imageCaption.trim())}</figcaption>`
      : "";
    insertHtmlAtCursor(`<figure><img src="${safeSrc}" alt="${safeAlt}" />${captionHtml}</figure><p><br /></p>`);
    setImageAlt("");
    setImageCaption("");
    setPanel("none");
  }

  function handleInsertLink() {
    const cleaned = linkUrl.trim();
    if (!cleaned) return;
    const selectedText = savedRangeRef.current?.toString().trim() ?? "";
    const text = escapeHtml(linkLabel.trim() || selectedText || cleaned);
    insertHtmlAtCursor(`<a href="${escapeHtml(cleaned)}">${text}</a>`);
    setLinkUrl("https://");
    setLinkLabel("");
    setPanel("none");
  }

  return (
    <div className="border border-border bg-white">
      <RichTextToolbar
        mode={mode}
        panel={panel}
        hideImageOption={hideImageOption}
        onSetMode={setMode}
        onRunCommand={runCommand}
        onInsertHtml={insertHtmlAtCursor}
        onTogglePanel={openSubPanel}
      />

      {!hideImageOption && panel === "image" && (
        <RichTextImagePanel
          imageUrl={imageUrl}
          imageAlt={imageAlt}
          imageCaption={imageCaption}
          uploadingImage={uploadingImage}
          imageError={imageError}
          fileInputRef={fileInputRef}
          onImageUrlChange={setImageUrl}
          onImageAltChange={setImageAlt}
          onImageCaptionChange={setImageCaption}
          onUploadFile={handleDetailImageUpload}
          onInsert={handleInsertImage}
          onClose={() => setPanel("none")}
        />
      )}

      {panel === "link" && (
        <RichTextLinkPanel
          linkLabel={linkLabel}
          linkUrl={linkUrl}
          onLinkLabelChange={setLinkLabel}
          onLinkUrlChange={setLinkUrl}
          onInsert={handleInsertLink}
          onClose={() => setPanel("none")}
        />
      )}

      {mode === "visual" ? (
        <div
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          tabIndex={0}
          contentEditable
          suppressContentEditableWarning
          onInput={syncFromDom}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
          aria-label={ariaLabel}
          className={`blog-rich-content overflow-y-auto px-4 py-4 outline-none ${minHeightClass}`}
        />
      ) : (
        <textarea
          rows={13}
          aria-label={ariaLabel}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="<h2>Heading</h2><p>Write or paste HTML...</p><figure><img src='/products/rose-silk.png' alt='' /></figure>"
          className="w-full resize-y bg-popover p-4 font-mono text-xs leading-6 text-foreground outline-none"
        />
      )}
    </div>
  );
}
