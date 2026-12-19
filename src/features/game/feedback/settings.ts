import { create } from "zustand";
import { readSetting, writeSetting } from "../../../shared/lib/storage";

interface FeedbackSettings {
  sound: boolean;
  vibration: boolean;
  toggle(which: "sound" | "vibration"): void;
}

const key = (which: string) => `topo.${which}`;
const saved = (which: string) => readSetting(key(which)) !== "off";

/** Whether the table may make sounds and vibrate; both on until turned off, and remembered. */
export const useFeedbackSettings = create<FeedbackSettings>((set, get) => ({
  sound: saved("sound"),
  vibration: saved("vibration"),
  toggle: (which) => {
    const on = !get()[which];
    writeSetting(key(which), on ? "on" : "off");
    set({ [which]: on });
  },
}));

/** Phones and tablets that can vibrate from a web page: Android does, iPhones and iPads don't allow it. */
export const canVibrate = () => "vibrate" in navigator && globalThis.matchMedia("(pointer: coarse)").matches;
