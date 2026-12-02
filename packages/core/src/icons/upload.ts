import { defineStateIcon } from "../define-state-icon";

export const uploadStateIcon = defineStateIcon({
  id: "upload",
  title: "Upload",
  description: "Shows the current state of a file upload.",
  category: "async",
  states: {
    idle: { icon: "upload", label: "Upload", description: "Ready to upload." },
    loading: {
      icon: "loader-circle",
      label: "Uploading",
      description: "Uploading is in progress.",
      continuous: true,
    },
    checking: {
      icon: "refresh-cw",
      label: "Checking upload status",
      description: "Verifying whether the upload succeeded on the server.",
      continuous: true,
    },
    "outcome-unknown": {
      icon: "circle-help",
      label: "Upload status unknown",
      description:
        "The upload timed out before confirmation. The operation may have succeeded on the server.",
    },
    success: {
      icon: "circle-check",
      label: "Upload complete",
      description: "Upload complete successfully.",
    },
    error: {
      icon: "circle-alert",
      label: "Upload failed",
      description: "The upload action failed.",
    },
  },
  initialState: "idle",
  transition: "scale-fade",
  tags: [
    "upload",
    "idle",
    "loading",
    "checking",
    "outcome-unknown",
    "success",
    "error",
  ],
  source: {
    library: "lucide",
    license: "ISC",
    url: "https://lucide.dev",
    icons: [
      "upload",
      "loader-circle",
      "refresh-cw",
      "circle-help",
      "circle-check",
      "circle-alert",
    ],
  },
});

export type UploadState = keyof typeof uploadStateIcon.states;
