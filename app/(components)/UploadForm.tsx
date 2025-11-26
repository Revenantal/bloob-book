'use client';

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { uploadSave } from "@/app/upload/actions";

type Props = {
  uploadLimitMb: number;
};

export default function UploadForm({ uploadLimitMb }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [characterUuid, setCharacterUuid] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onDrop: React.DragEventHandler<HTMLDivElement> = (event) => {
    event.preventDefault();
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) {
      setFile(dropped);
      setError(null);
    }
  };

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    if (!file) {
      setError("Select a .es3 file to upload.");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".es3")) {
      setError("Only .es3 files are supported.");
      return;
    }
    if (file.size > uploadLimitMb * 1024 * 1024) {
      setError(`File exceeds ${uploadLimitMb} MB limit.`);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    setError(null);
    startTransition(async () => {
      const res = await uploadSave(formData);
      if (res.error) {
        setError(res.error);
      } else if (res.characterUuid) {
        setCharacterUuid(res.characterUuid);
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div
        className="glass rounded-2xl border border-dashed border-white/30 p-6 text-center transition hover:border-white/60"
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter") inputRef.current?.click();
        }}
      >
        <p className="text-sm uppercase tracking-[0.2em] text-sky-100">Drag & drop</p>
        <p className="mt-1 text-lg font-semibold text-white">Unity ES3 save (.es3)</p>
        <p className="text-sm text-slate-200/70">Max size: {uploadLimitMb} MB</p>
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5"
            onClick={() => inputRef.current?.click()}
          >
            Choose file
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".es3"
          className="hidden"
          onChange={(event) => {
            const next = event.target.files?.[0] ?? null;
            setFile(next);
            setError(null);
            setCharacterUuid(null);
          }}
        />
        {file ? <p className="mt-3 text-slate-200">Selected: {file.name}</p> : null}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-sky-300 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Uploading..." : "Upload and Parse"}
        </button>
        {characterUuid ? (
          <Link
            href={`/characters/${characterUuid}`}
            className="text-sm font-semibold text-white/90 underline underline-offset-4"
          >
            View character
          </Link>
        ) : null}
      </div>
      {error ? <p className="text-sm text-rose-200">{error}</p> : null}
    </form>
  );
}
