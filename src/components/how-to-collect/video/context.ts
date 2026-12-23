"use client";

import { createContext, useContext } from "react";
import type { VideoStep } from "./timeline";

export interface VideoContextValue {
  steps: VideoStep[];
  /** This site's host, for the address bar in the browser scenes. */
  host: string;
  replay: () => void;
}

export const VideoContext = createContext<VideoContextValue>({
  steps: [],
  host: "",
  replay: () => {},
});

export const useVideo = () => useContext(VideoContext);
