"use client";

import { useEffect, useRef, useState } from "react";
import { CurvePoint, parseDynoCsv } from "@/lib/dynoCsv";

export default function DynoFolderWatcher({
  entries,
  onAutoLogRun,
}: {
  entries: any[];
  onAutoLogRun: (
    entryId: string,
    runNumber: number,
    power: number,
    torque: number,
    status: string,
    curveData?: CurvePoint[]
  ) => Promise<void>;
}) {
  const [dirHandle, setDirHandle] = useState<any>(null);
  const [folderName, setFolderName] = useState<string>("");
  const [watching, setWatching] = useState<boolean>(false);
  const [targetEntryId, setTargetEntryId] = useState<string>("");
  const [lastSyncLog, setLastSyncLog] = useState<string>("No folder linked yet.");
  const processedFilesRef = useRef<Set<string>>(new Set());
  const fallbackInputRef = useRef<HTMLInputElement | null>(null);

  const activeDynoVehicle =
    entries.find((e) => e.status === "running" || e.status === "strapped") ||
    entries.find((e) => e.id === targetEntryId) ||
    entries[0];

  useEffect(() => {
    if (activeDynoVehicle && activeDynoVehicle.id !== targetEntryId) {
      setTargetEntryId(activeDynoVehicle.id);
    }
  }, [activeDynoVehicle?.id]);

  async function processCsvFile(file: File) {
    const target =
      entries.find((e) => e.status === "running" || e.status === "strapped") ||
      entries.find((e) => e.id === targetEntryId);

    if (!target) {
      setLastSyncLog(`Detected ${file.name}, but no vehicle is selected in the queue.`);
      return;
    }

    const text = await file.text();
    const parsed = parseDynoCsv(text);

    if (parsed.points.length < 2 || parsed.peakPower <= 0) {
      setLastSyncLog(`Skipped ${file.name} (could not read RPM/Power columns).`);
      return;
    }

    const existingRuns = target.dyno_runs || [];
    const nextRun =
      existingRuns.length > 0
        ? Math.max(...existingRuns.map((r: any) => Number(r.run_number))) + 1
        : 1;

    await onAutoLogRun(
      target.id,
      nextRun,
      parsed.peakPower,
      parsed.peakTorque,
      "completed",
      parsed.points
    );

    setLastSyncLog(
      `SYNCED: ${file.name} → ${target.driver_cars?.make} ${target.driver_cars?.model} (Run #${nextRun}: ${parsed.peakPower} / ${parsed.peakTorque})`
    );
  }

  async function handleSelectFolder() {
    const picker = (window as any).showDirectoryPicker;
    if (!picker) {
      // Safari / Firefox fallback: trigger folder/multi-file picker directly
      fallbackInputRef.current?.click();
      return;
    }

    try {
      const handle = await picker({ mode: "read" });
      const initialFiles = new Set<string>();
      for await (const [name, entry] of handle.entries()) {
        if (entry.kind === "file" && /\.(csv|txt)$/i.test(name)) {
          const file = await entry.getFile();
          initialFiles.add(`${name}:${file.lastModified}`);
        }
      }
      processedFilesRef.current = initialFiles;
      setDirHandle(handle);
      setFolderName(handle.name);
      setWatching(true);
      setLastSyncLog(`Live watching "${handle.name}" (${initialFiles.size} older files skipped). Ready for next pull...`);
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        fallbackInputRef.current?.click();
      }
    }
  }

  async function handleFallbackFolderFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).filter((f) => /\.(csv|txt)$/i.test(f.name));
    if (files.length === 0) {
      setLastSyncLog("No .csv or .txt dyno run files found in selection.");
      return;
    }
    // Sort oldest -> newest so Run #1, #2, #3 import in chronological order
    files.sort((a, b) => a.lastModified - b.lastModified);
    const firstPath = (files[0] as any).webkitRelativePath || "";
    const pickedFolder = firstPath.includes("/") ? firstPath.split("/")[0] : `${files.length} file(s)`;
    setFolderName(pickedFolder);

    for (const file of files) {
      await processCsvFile(file);
    }
    e.target.value = "";
  }

  useEffect(() => {
    if (!watching || !dirHandle) return;

    const interval = setInterval(async () => {
      try {
        for await (const [name, handle] of dirHandle.entries()) {
          if (handle.kind !== "file" || !/\.(csv|txt)$/i.test(name)) continue;
          const file = await handle.getFile();
          const fileKey = `${name}:${file.lastModified}`;
          if (processedFilesRef.current.has(fileKey)) continue;

          processedFilesRef.current.add(fileKey);
          await processCsvFile(file);
        }
      } catch (err: any) {
        setLastSyncLog(`Folder read error: ${err?.message || "Permission lost"}`);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [watching, dirHandle, entries, targetEntryId]);

  return (
    <div className="bg-zinc-950 border border-red-500/30 rounded-2xl p-5 space-y-4">
      <input
        ref={fallbackInputRef}
        type="file"
        multiple
        accept=".csv,.txt"
        onChange={handleFallbackFolderFiles}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${watching ? "bg-emerald-400 animate-ping" : "bg-zinc-600"}`} />
            <h3 className="text-sm font-black uppercase tracking-wider text-white">
              Live Dyno Export Folder Auto-Sync
            </h3>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Live continuous watching in Chrome/Edge on dyno PCs, or instant batch folder import in Safari.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {watching && (
            <button
              type="button"
              onClick={() => setWatching(false)}
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300"
            >
              Pause Watcher
            </button>
          )}
          <button
            type="button"
            onClick={handleSelectFolder}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black uppercase text-xs tracking-wider shadow-md shadow-red-600/20 transition"
          >
            {folderName ? `Linked: ${folderName}` : "Link Dyno Export Folder"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-zinc-800/80 items-center">
        <div>
          <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">
            Active Vehicle Receiving Next Auto-Pull
          </label>
          <select
            value={targetEntryId}
            onChange={(e) => setTargetEntryId(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-amber-400"
          >
            {entries.length === 0 && <option value="">No vehicles in queue</option>}
            {entries.map((ent) => (
              <option key={ent.id} value={ent.id}>
                {ent.driver_cars?.make} {ent.driver_cars?.model} ({ent.drivers?.full_name}) — [{ent.status.toUpperCase()}]
              </option>
            ))}
          </select>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl px-3.5 py-2.5">
          <span className="block text-[10px] font-black uppercase text-zinc-500">Watcher Status</span>
          <p className="text-xs font-semibold text-emerald-400 truncate mt-0.5">{lastSyncLog}</p>
        </div>
      </div>
    </div>
  );
}
