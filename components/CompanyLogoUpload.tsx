"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { pick } from "@/lib/i18n";

type Props = {
  value: string;
  savedValue: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onReadingChange: (reading: boolean) => void;
};

export default function CompanyLogoUpload({
  value,
  savedValue,
  disabled,
  onChange,
  onReadingChange,
}: Props) {
  const { lang } = useLanguage();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const chooseButton = useRef<HTMLButtonElement>(null);
  const reader = useRef<FileReader | null>(null);
  const sequence = useRef(0);
  const [selected, setSelected] = useState<{
    value: string;
    name: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dirty = value !== savedValue;

  useEffect(
    () => () => {
      sequence.current++;
      reader.current?.abort();
      onReadingChange(false);
    },
    [onReadingChange],
  );

  async function select(files: FileList | null) {
    if (disabled || !files?.length) return;
    const version = ++sequence.current;
    reader.current?.abort();
    setReading(false);
    onReadingChange(false);
    setError("");
    if (files.length !== 1) {
      setError(
        pick(
          lang,
          "Choisissez une seule image pour votre logo.",
          "Choose a single image for your logo.",
        ),
      );
      return;
    }
    const file = files[0];
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError(
        pick(
          lang,
          "Format non pris en charge. Choisissez une image PNG, JPEG ou WebP.",
          "Unsupported format. Choose a PNG, JPEG, or WebP image.",
        ),
      );
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError(
        pick(
          lang,
          "Cette image dépasse 2 Mo. Choisissez un fichier plus léger.",
          "This image exceeds 2 MB. Choose a smaller file.",
        ),
      );
      return;
    }
    if (!file.size) {
      setError(
        pick(
          lang,
          "Ce fichier est vide. Choisissez une autre image.",
          "This file is empty. Choose another image.",
        ),
      );
      return;
    }
    setReading(true);
    onReadingChange(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const current = new FileReader();
        reader.current = current;
        current.onload = () => resolve(String(current.result));
        current.onerror = () =>
          reject(
            new Error(
              pick(
                lang,
                "Impossible de lire cette image. Réessayez avec un autre fichier.",
                "Unable to read this image. Try another file.",
              ),
            ),
          );
        current.onabort = () =>
          reject(new Error(pick(lang, "Lecture annulée.", "Reading aborted.")));
        current.readAsDataURL(file);
      });
      const preview = new Image();
      preview.src = dataUrl;
      try {
        await preview.decode();
      } catch {
        throw new Error(
          pick(
            lang,
            "Cette image est illisible ou endommagée. Choisissez un autre fichier.",
            "This image is unreadable or corrupted. Choose another file.",
          ),
        );
      }
      if (version !== sequence.current) return;
      setSelected({ value: dataUrl, name: file.name });
      onChange(dataUrl);
    } catch (cause) {
      if (version === sequence.current)
        setError(
          cause instanceof Error
            ? cause.message
            : pick(lang, "Impossible de lire cette image.", "Unable to read this image."),
        );
    } finally {
      if (version === sequence.current) {
        setReading(false);
        onReadingChange(false);
      }
    }
  }

  function remove() {
    sequence.current++;
    reader.current?.abort();
    setReading(false);
    onReadingChange(false);
    setError("");
    setSelected(null);
    onChange("");
    if (input.current) input.current.value = "";
    chooseButton.current?.focus();
  }

  return (
    <section className="company-logo" aria-labelledby={`${id}-label`}>
      <label id={`${id}-label`} htmlFor={id}>
        {pick(lang, "Logo de l’entreprise", "Company logo")}
      </label>
      <div
        className={`logo-import ${dragging ? "is-dragging" : ""} ${error ? "has-error" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void select(event.dataTransfer.files);
        }}
      >
        <input
          ref={input}
          id={id}
          type="file"
          className="sr-only logo-file-input"
          accept="image/png,image/jpeg,image/webp"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-help ${id}-status${error ? ` ${id}-error` : ""}`}
          onChange={(event) => {
            void select(event.target.files);
            event.target.value = "";
          }}
        />
        {value ? (
          <div className="logo-preview">
            {/* A data URL must stay unchanged: the same image is stored and printed. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={pick(lang, "Aperçu du logo de l’entreprise", "Company logo preview")}
            />
          </div>
        ) : (
          <div className="logo-placeholder" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 4h16v16H4z M4 16l5-5 4 4 3-3 4 4" />
              <circle cx="15" cy="8" r="1.5" />
            </svg>
          </div>
        )}
        <div className="logo-details">
          <strong>
            {value
              ? selected?.value === value
                ? selected.name
                : dirty
                  ? pick(lang, "Aperçu du logo sélectionné", "Selected logo preview")
                  : pick(lang, "Logo enregistré", "Saved logo")
              : pick(lang, "Ajoutez votre logo", "Add your logo")}
          </strong>
          {value && selected?.value !== value && (
            <span className="field-help">
              {dirty
                ? pick(
                    lang,
                    "Le nom du fichier n’est plus disponible.",
                    "File name is no longer available.",
                  )
                : pick(
                    lang,
                    "Le nom d’origine n’est pas conservé.",
                    "The original filename is not kept.",
                  )}
            </span>
          )}
          <p id={`${id}-help`} className="field-help">
            {pick(lang, "PNG, JPEG ou WebP · 2 Mo maximum.", "PNG, JPEG or WebP · 2 MB max.")}
            <span className="logo-drop-help">
              {" "}
              {pick(lang, "Glissez-déposez une image ici.", "Drag and drop an image here.")}
            </span>
          </p>
          <div className="logo-actions">
            <button
              ref={chooseButton}
              type="button"
              className="button secondary small-button"
              disabled={disabled}
              onClick={() => input.current?.click()}
            >
              {value
                ? pick(lang, "Remplacer", "Replace")
                : pick(lang, "Choisir une image", "Choose an image")}
            </button>
            {value && (
              <button
                type="button"
                className="text-link"
                disabled={disabled}
                onClick={remove}
              >
                {pick(lang, "Retirer", "Remove")}
              </button>
            )}
          </div>
        </div>
      </div>
      <p
        id={`${id}-status`}
        className={`field-help logo-save-status ${value && !dirty ? "is-saved" : ""}`}
        role="status"
      >
        {reading
          ? pick(lang, "Lecture de l’image…", "Reading image…")
          : dirty
            ? value
              ? pick(
                  lang,
                  "Aperçu local — enregistrez votre entreprise pour conserver ce logo.",
                  "Local preview — save your business profile to keep this logo.",
                )
              : pick(
                  lang,
                  "Retrait non enregistré — enregistrez votre entreprise pour le confirmer.",
                  "Removal unsaved — save your business profile to confirm.",
                )
            : value
              ? pick(
                  lang,
                  "✓ Logo enregistré dans votre profil.",
                  "✓ Logo saved to your profile.",
                )
              : pick(
                  lang,
                  "Le logo sera enregistré avec le bouton « Enregistrer mon entreprise ».",
                  "The logo is saved when you click “Save my business”.",
                )}
      </p>
      {error && (
        <p id={`${id}-error`} role="alert" className="notice error logo-error">
          {error}
        </p>
      )}
    </section>
  );
}
