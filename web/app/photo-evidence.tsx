"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, Minus, Plus, X } from "lucide-react";
import { photoDetections, type Detection, type PhotoAnalysis } from "@/lib/claim-api";
import { Block } from "@/components/block";
import { micro, tag } from "@/components/vc-ui";

const analysisStatus: Record<PhotoAnalysis["status"], string> = {
  not_provided: "No damage photo was submitted.",
  disabled: "Photo received. The damage detector is disabled.",
  invalid_image: "The damage photo could not be read.",
  unavailable: "The damage detector is unavailable.",
  rejected: "The damage detector returned invalid results.",
  analyzed: "Photo analysis completed.",
};

const partStatus = {
  not_configured: "The vehicle part detector is not configured.",
  unavailable: "The vehicle part detector is unavailable.",
  rejected: "The vehicle part detector returned invalid results.",
  analyzed: null,
};

type PhotoEvidenceProps = {
  analysis: PhotoAnalysis;
  file: File | null;
  index?: string;
};

function Boxes({ detections, large = false }: { detections: Detection[]; large?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {detections.map(({ box_xyxy: [left, top, right, bottom] }, index) => (
        <span
          key={index}
          className={`absolute border-white shadow-[0_0_0_1px_rgba(11,14,24,0.5)] ${large ? "border-2" : "border-[1.5px]"}`}
          style={{ left: `${left * 100}%`, top: `${top * 100}%`, width: `${(right - left) * 100}%`, height: `${(bottom - top) * 100}%` }}
        >
          <span className="absolute -left-px -top-px -translate-y-full bg-vc-night px-1.5 py-1 font-vc-mono text-[10px] leading-none text-white">
            {String(index + 1).padStart(2, "0")}
          </span>
        </span>
      ))}
    </div>
  );
}

export function PhotoEvidence({ analysis, file, index }: PhotoEvidenceProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!file || analysis.status === "invalid_image") {
      setImageUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file, analysis.status]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "+" || event.key === "=") setZoom((value) => Math.min(value + 0.25, 3));
      if (event.key === "-") setZoom((value) => Math.max(value - 0.25, 1));
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    window.vcLenis?.stop();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      window.vcLenis?.start();
    };
  }, [isOpen]);

  function closeViewer() {
    setIsOpen(false);
    setZoom(1);
  }

  const detections = photoDetections(analysis.evidence);
  const localization = analysis.part_localization;
  if (analysis.status === "not_provided") return null;

  const control = "grid size-9 place-items-center border border-white/20 text-white transition-colors hover:border-white/60 disabled:opacity-30";

  return (
    <>
      <Block
        id="photo-title"
        index={index}
        title="Damage photo"
        note={analysis.status === "analyzed" ? `${detections.length} ${detections.length === 1 ? "detection" : "detections"}` : analysis.status.replaceAll("_", " ")}
      >
        <div className="grid grid-cols-1 gap-8 @md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @md:items-start">
          {imageUrl ? (
            <figure>
              <div className="relative border border-vc-line bg-vc-white p-2">
                <button type="button" onClick={() => setIsOpen(true)} aria-label="Open damage photo" className="group relative block w-full cursor-zoom-in">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt="Uploaded vehicle damage" className="block h-auto w-full" />
                  <Boxes detections={detections} />
                  <span className={`${micro} absolute bottom-2 right-2 inline-flex items-center gap-1.5 bg-vc-night px-2 py-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100`}>
                    <Maximize2 aria-hidden="true" className="size-3" />
                    Full size
                  </span>
                </button>
              </div>
              <figcaption className={`${micro} mt-2 flex justify-between gap-3 text-vc-ink-3`}>
                <span>ev-photo-observation</span>
                <span className="truncate normal-case tracking-[0.02em]">{file?.name}</span>
              </figcaption>
            </figure>
          ) : (
            <div className={`${micro} grid h-56 place-items-center border border-dashed border-vc-line-2 text-vc-ink-3`}>
              No damage photo loaded
            </div>
          )}

          <div className="min-w-0">
            <p className="text-[14px] leading-[1.6] text-vc-ink">{analysis.evidence?.claim ?? analysisStatus[analysis.status]}</p>
            {analysis.status === "analyzed" && analysis.part_status && partStatus[analysis.part_status] && (
              <p className="mt-2 text-[13.5px] text-vc-ink-2">{partStatus[analysis.part_status]}</p>
            )}
            {localization && localization.total_detections > 0 && (
              <div className="mt-3 text-[13.5px] leading-[1.55] text-vc-ink-2">
                {localization.located_detections} of {localization.total_detections} damage detections linked to a vehicle part
                {localization.parts.length > 0 && (
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    {localization.parts.map((part) => (
                      <span key={part} className={tag}>
                        {part.replaceAll("_", " ")}
                      </span>
                    ))}
                  </span>
                )}
              </div>
            )}
            {detections.length > 0 && (
              <table className="mt-6 w-full border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-vc-ink">
                    {["#", "Finding", "Score"].map((heading, i) => (
                      <th key={heading} scope="col" className={`${micro} py-2 font-normal text-vc-ink-3 ${i === 2 ? "text-right" : "pr-3"}`}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detections.map((detection, i) => (
                    <tr key={i} className="border-b border-vc-line">
                      <td className="py-3 pr-3 font-vc-mono text-[11px] text-vc-ink-3">{String(i + 1).padStart(2, "0")}</td>
                      <td className="py-3 pr-3 capitalize text-vc-ink">
                        {detection.label.replaceAll("_", " ")}
                        {detection.part && <span className="text-vc-ink-3"> · {detection.part.replaceAll("_", " ")}</span>}
                      </td>
                      <td className="py-3 text-right font-vc-mono text-[12px] text-vc-ink-2 tabular-nums">{Math.round(detection.confidence * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {detections.length > 0 && <p className="mt-2 text-[12px] text-vc-ink-3">Score is the detector&apos;s own confidence.</p>}
          </div>
        </div>
      </Block>

      {isOpen &&
        imageUrl &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            data-lenis-prevent=""
            aria-label="Damage photo viewer"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeViewer();
            }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-vc-night/95 p-4 animate-in fade-in-0 duration-200"
          >
            <div className="absolute right-5 top-5 z-10 flex items-center gap-2">
              <button type="button" onClick={() => setZoom((value) => Math.max(value - 0.25, 1))} disabled={zoom <= 1} aria-label="Zoom out" className={control}>
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span className="min-w-12 text-center font-vc-mono text-[12px] text-white tabular-nums">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom((value) => Math.min(value + 0.25, 3))} disabled={zoom >= 3} aria-label="Zoom in" className={control}>
                <Plus className="size-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setZoom(1)} className={`${micro} ml-2 h-9 border border-white/25 px-3 text-white transition-colors hover:border-white`}>
                Reset
              </button>
              <button type="button" onClick={closeViewer} aria-label="Close viewer" className="ml-2 grid size-9 place-items-center bg-white text-vc-ink transition-colors hover:bg-neutral-200">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex h-full w-full items-center justify-center overflow-auto pt-12">
              <div className="relative max-w-full shrink-0" style={{ transform: `scale(${zoom})`, transition: "transform 180ms ease" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl} alt="Full-size vehicle damage" draggable={false} className="block h-auto max-h-[calc(100svh-7rem)] w-auto max-w-full" />
                <Boxes detections={detections} large />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
