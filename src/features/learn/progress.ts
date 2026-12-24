import { readSetting, writeSetting } from "../../shared/lib/storage";

const KEY = "topo.lessons";

/** The ids of the lessons finished on this device. */
export function loadFinished(): Set<string> {
  return new Set((readSetting(KEY) ?? "").split(",").filter(Boolean));
}

export function saveFinished(id: string): void {
  writeSetting(KEY, [...loadFinished().add(id)].join(","));
}
