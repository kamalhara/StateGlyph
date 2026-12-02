import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const s = (name, icon, label, description, continuous = false) => ({
  name,
  icon,
  label,
  description,
  continuous,
});
const asyncIcon = (
  slug,
  camel,
  pascal,
  title,
  actionIcon,
  loadingName,
  loadingLabel,
  successName,
  successLabel,
  description,
  coreCategory = "async",
  docsCategory = "Async workflows",
  supportsOutcomeStates = false,
) => ({
  slug,
  camel,
  pascal,
  title,
  actionIcon,
  description,
  coreCategory,
  docsCategory,
  transition: "scale-fade",
  initialState: "idle",
  states: [
    s("idle", actionIcon, title, `Ready to ${title.toLowerCase()}.`),
    s(
      loadingName,
      "loader-circle",
      loadingLabel,
      `${loadingLabel} is in progress.`,
      true,
    ),
    ...(supportsOutcomeStates
      ? [
          s(
            "checking",
            "refresh-cw",
            `Checking ${title.toLowerCase()} status`,
            `Verifying whether the ${title.toLowerCase()} succeeded on the server.`,
            true,
          ),
          s(
            "outcome-unknown",
            "circle-help",
            `${title} status unknown`,
            `The ${title.toLowerCase()} timed out before confirmation. The operation may have succeeded on the server.`,
          ),
        ]
      : []),
    s(
      successName,
      successName === "installed" ? "package-check" : "circle-check",
      successLabel,
      `${successLabel} successfully.`,
    ),
    s(
      "error",
      "circle-alert",
      `${title} failed`,
      `The ${title.toLowerCase()} action failed.`,
    ),
  ],
});
const pair = (
  slug,
  camel,
  pascal,
  title,
  description,
  coreCategory,
  docsCategory,
  initialState,
  states,
) => ({
  slug,
  camel,
  pascal,
  title,
  description,
  coreCategory,
  docsCategory,
  initialState,
  states,
  transition: "morph",
});

const extendedIcons = [
  {
    slug: "wifi",
    camel: "wifi",
    pascal: "Wifi",
    title: "Wi-Fi",
    description: "Represents wi-fi across off, weak, strong states.",
    coreCategory: "connectivity",
    docsCategory: "Connectivity",
    transition: "scale-fade",
    initialState: "off",
    states: [
      {
        name: "off",
        icon: "wifi-off",
        label: "Wi-Fi off",
        description: "Wi-Fi off.",
        continuous: false,
      },
      {
        name: "weak",
        icon: "wifi-low",
        label: "Weak Wi-Fi signal",
        description: "Weak Wi-Fi signal.",
        continuous: false,
      },
      {
        name: "strong",
        icon: "wifi-high",
        label: "Strong Wi-Fi signal",
        description: "Strong Wi-Fi signal.",
        continuous: false,
      },
    ],
  },
  {
    slug: "bluetooth",
    camel: "bluetooth",
    pascal: "Bluetooth",
    title: "Bluetooth",
    description: "Represents bluetooth across off, on, connected states.",
    coreCategory: "connectivity",
    docsCategory: "Connectivity",
    transition: "scale-fade",
    initialState: "off",
    states: [
      {
        name: "off",
        icon: "bluetooth-off",
        label: "Bluetooth off",
        description: "Bluetooth off.",
        continuous: false,
      },
      {
        name: "on",
        icon: "bluetooth",
        label: "Bluetooth on",
        description: "Bluetooth on.",
        continuous: false,
      },
      {
        name: "connected",
        icon: "bluetooth-connected",
        label: "Bluetooth connected",
        description: "Bluetooth connected.",
        continuous: false,
      },
    ],
  },
  {
    slug: "ethernet",
    camel: "ethernet",
    pascal: "Ethernet",
    title: "Ethernet",
    description: "Represents ethernet across disconnected, connected states.",
    coreCategory: "connectivity",
    docsCategory: "Connectivity",
    transition: "slide",
    initialState: "disconnected",
    states: [
      {
        name: "disconnected",
        icon: "unplug",
        label: "Cable disconnected",
        description: "Cable disconnected.",
        continuous: false,
      },
      {
        name: "connected",
        icon: "cable",
        label: "Cable connected",
        description: "Cable connected.",
        continuous: false,
      },
    ],
  },
  {
    slug: "cellular",
    camel: "cellular",
    pascal: "Cellular",
    title: "Cellular signal",
    description: "Represents cellular signal across offline, low, high states.",
    coreCategory: "connectivity",
    docsCategory: "Connectivity",
    transition: "scale-fade",
    initialState: "offline",
    states: [
      {
        name: "offline",
        icon: "signal-zero",
        label: "No cellular signal",
        description: "No cellular signal.",
        continuous: false,
      },
      {
        name: "low",
        icon: "signal-low",
        label: "Low cellular signal",
        description: "Low cellular signal.",
        continuous: false,
      },
      {
        name: "high",
        icon: "signal-high",
        label: "High cellular signal",
        description: "High cellular signal.",
        continuous: false,
      },
    ],
  },
  {
    slug: "lock",
    camel: "lock",
    pascal: "Lock",
    title: "Lock",
    description: "Represents lock across unlocked, locked states.",
    coreCategory: "security",
    docsCategory: "Security and privacy",
    transition: "morph",
    initialState: "unlocked",
    states: [
      {
        name: "unlocked",
        icon: "lock-open",
        label: "Unlocked",
        description: "Unlocked.",
        continuous: false,
      },
      {
        name: "locked",
        icon: "lock",
        label: "Locked",
        description: "Locked.",
        continuous: false,
      },
    ],
  },
  {
    slug: "visibility",
    camel: "visibility",
    pascal: "Visibility",
    title: "Visibility",
    description: "Represents visibility across visible, hidden states.",
    coreCategory: "security",
    docsCategory: "Security and privacy",
    transition: "morph",
    initialState: "visible",
    states: [
      {
        name: "visible",
        icon: "eye",
        label: "Visible",
        description: "Visible.",
        continuous: false,
      },
      {
        name: "hidden",
        icon: "eye-off",
        label: "Hidden",
        description: "Hidden.",
        continuous: false,
      },
    ],
  },
  {
    slug: "shield",
    camel: "shield",
    pascal: "Shield",
    title: "Protection",
    description:
      "Represents protection across unprotected, protected, restricted states.",
    coreCategory: "security",
    docsCategory: "Security and privacy",
    transition: "scale-fade",
    initialState: "unprotected",
    states: [
      {
        name: "unprotected",
        icon: "shield",
        label: "Unprotected",
        description: "Unprotected.",
        continuous: false,
      },
      {
        name: "protected",
        icon: "shield-check",
        label: "Protected",
        description: "Protected.",
        continuous: false,
      },
      {
        name: "restricted",
        icon: "shield-ban",
        label: "Access restricted",
        description: "Access restricted.",
        continuous: false,
      },
    ],
  },
  {
    slug: "authentication",
    camel: "authentication",
    pascal: "Authentication",
    title: "Authentication",
    description:
      "Represents authentication across signed out, signed in, expired states.",
    coreCategory: "security",
    docsCategory: "Security and privacy",
    transition: "crossfade",
    initialState: "signed-out",
    states: [
      {
        name: "signed-out",
        icon: "user-round",
        label: "Signed out",
        description: "Signed out.",
        continuous: false,
      },
      {
        name: "signed-in",
        icon: "user-round-check",
        label: "Signed in",
        description: "Signed in.",
        continuous: false,
      },
      {
        name: "expired",
        icon: "user-round-x",
        label: "Session expired",
        description: "Session expired.",
        continuous: false,
      },
    ],
  },
  {
    slug: "theme",
    camel: "theme",
    pascal: "Theme",
    title: "Theme",
    description: "Represents theme across light, dark, system states.",
    coreCategory: "appearance",
    docsCategory: "Appearance",
    transition: "rotate",
    initialState: "light",
    states: [
      {
        name: "light",
        icon: "sun",
        label: "Light theme",
        description: "Light theme.",
        continuous: false,
      },
      {
        name: "dark",
        icon: "moon",
        label: "Dark theme",
        description: "Dark theme.",
        continuous: false,
      },
      {
        name: "system",
        icon: "monitor",
        label: "System theme",
        description: "System theme.",
        continuous: false,
      },
    ],
  },
  {
    slug: "brightness",
    camel: "brightness",
    pascal: "Brightness",
    title: "Brightness",
    description: "Represents brightness across low, medium, high states.",
    coreCategory: "appearance",
    docsCategory: "Appearance",
    transition: "scale-fade",
    initialState: "low",
    states: [
      {
        name: "low",
        icon: "sun-dim",
        label: "Low brightness",
        description: "Low brightness.",
        continuous: false,
      },
      {
        name: "medium",
        icon: "sun-medium",
        label: "Medium brightness",
        description: "Medium brightness.",
        continuous: false,
      },
      {
        name: "high",
        icon: "sun",
        label: "High brightness",
        description: "High brightness.",
        continuous: false,
      },
    ],
  },
  {
    slug: "contrast",
    camel: "contrast",
    pascal: "Contrast",
    title: "Contrast",
    description: "Represents contrast across standard, high, soft states.",
    coreCategory: "appearance",
    docsCategory: "Appearance",
    transition: "crossfade",
    initialState: "standard",
    states: [
      {
        name: "standard",
        icon: "circle",
        label: "Standard contrast",
        description: "Standard contrast.",
        continuous: false,
      },
      {
        name: "high",
        icon: "contrast",
        label: "High contrast",
        description: "High contrast.",
        continuous: false,
      },
      {
        name: "soft",
        icon: "circle-dashed",
        label: "Soft contrast",
        description: "Soft contrast.",
        continuous: false,
      },
    ],
  },
  {
    slug: "tool",
    camel: "tool",
    pascal: "Tool",
    title: "Editing tool",
    description: "Represents editing tool across select, draw, erase states.",
    coreCategory: "editing",
    docsCategory: "Editing tools",
    transition: "rotate",
    initialState: "select",
    states: [
      {
        name: "select",
        icon: "mouse-pointer-2",
        label: "Selection tool",
        description: "Selection tool.",
        continuous: false,
      },
      {
        name: "draw",
        icon: "pencil",
        label: "Drawing tool",
        description: "Drawing tool.",
        continuous: false,
      },
      {
        name: "erase",
        icon: "eraser",
        label: "Eraser tool",
        description: "Eraser tool.",
        continuous: false,
      },
    ],
  },
  {
    slug: "text-format",
    camel: "textFormat",
    pascal: "TextFormat",
    title: "Text format",
    description: "Represents text format across regular, bold, italic states.",
    coreCategory: "editing",
    docsCategory: "Editing tools",
    transition: "crossfade",
    initialState: "regular",
    states: [
      {
        name: "regular",
        icon: "type",
        label: "Regular text",
        description: "Regular text.",
        continuous: false,
      },
      {
        name: "bold",
        icon: "bold",
        label: "Bold text",
        description: "Bold text.",
        continuous: false,
      },
      {
        name: "italic",
        icon: "italic",
        label: "Italic text",
        description: "Italic text.",
        continuous: false,
      },
    ],
  },
  {
    slug: "alignment",
    camel: "alignment",
    pascal: "Alignment",
    title: "Text alignment",
    description:
      "Represents text alignment across start, center, end, justify states.",
    coreCategory: "editing",
    docsCategory: "Editing tools",
    transition: "slide",
    initialState: "start",
    states: [
      {
        name: "start",
        icon: "text-align-start",
        label: "Align to start",
        description: "Align to start.",
        continuous: false,
      },
      {
        name: "center",
        icon: "text-align-center",
        label: "Align to center",
        description: "Align to center.",
        continuous: false,
      },
      {
        name: "end",
        icon: "text-align-end",
        label: "Align to end",
        description: "Align to end.",
        continuous: false,
      },
      {
        name: "justify",
        icon: "text-align-justify",
        label: "Justified text",
        description: "Justified text.",
        continuous: false,
      },
    ],
  },
  {
    slug: "folder",
    camel: "folder",
    pascal: "Folder",
    title: "Folder",
    description: "Represents folder across closed, open, locked states.",
    coreCategory: "files",
    docsCategory: "Files and folders",
    transition: "morph",
    initialState: "closed",
    states: [
      {
        name: "closed",
        icon: "folder",
        label: "Folder closed",
        description: "Folder closed.",
        continuous: false,
      },
      {
        name: "open",
        icon: "folder-open",
        label: "Folder open",
        description: "Folder open.",
        continuous: false,
      },
      {
        name: "locked",
        icon: "folder-lock",
        label: "Folder locked",
        description: "Folder locked.",
        continuous: false,
      },
    ],
  },
  {
    slug: "file-access",
    camel: "fileAccess",
    pascal: "FileAccess",
    title: "File access",
    description:
      "Represents file access across private, shared, read only states.",
    coreCategory: "files",
    docsCategory: "Files and folders",
    transition: "crossfade",
    initialState: "private",
    states: [
      {
        name: "private",
        icon: "file-lock",
        label: "Private file",
        description: "Private file.",
        continuous: false,
      },
      {
        name: "shared",
        icon: "file-user",
        label: "Shared file",
        description: "Shared file.",
        continuous: false,
      },
      {
        name: "read-only",
        icon: "file-text",
        label: "Read-only file",
        description: "Read-only file.",
        continuous: false,
      },
    ],
  },
  {
    slug: "archive",
    camel: "archive",
    pascal: "Archive",
    title: "Archive",
    description: "Represents archive across unpacked, archived states.",
    coreCategory: "files",
    docsCategory: "Files and folders",
    transition: "scale-fade",
    initialState: "unpacked",
    states: [
      {
        name: "unpacked",
        icon: "folder-open",
        label: "Unpacked",
        description: "Unpacked.",
        continuous: false,
      },
      {
        name: "archived",
        icon: "archive",
        label: "Archived",
        description: "Archived.",
        continuous: false,
      },
    ],
  },
  {
    slug: "link",
    camel: "link",
    pascal: "Link",
    title: "Link",
    description: "Represents link across connected, broken, external states.",
    coreCategory: "files",
    docsCategory: "Files and folders",
    transition: "morph",
    initialState: "connected",
    states: [
      {
        name: "connected",
        icon: "link",
        label: "Link connected",
        description: "Link connected.",
        continuous: false,
      },
      {
        name: "broken",
        icon: "unlink",
        label: "Link broken",
        description: "Link broken.",
        continuous: false,
      },
      {
        name: "external",
        icon: "external-link",
        label: "External link",
        description: "External link.",
        continuous: false,
      },
    ],
  },
  {
    slug: "weather",
    camel: "weather",
    pascal: "Weather",
    title: "Weather",
    description:
      "Represents weather across sunny, cloudy, rainy, snowy states.",
    coreCategory: "weather",
    docsCategory: "Weather and time",
    transition: "crossfade",
    initialState: "sunny",
    states: [
      {
        name: "sunny",
        icon: "sun",
        label: "Sunny",
        description: "Sunny.",
        continuous: false,
      },
      {
        name: "cloudy",
        icon: "cloud",
        label: "Cloudy",
        description: "Cloudy.",
        continuous: false,
      },
      {
        name: "rainy",
        icon: "cloud-rain",
        label: "Rainy",
        description: "Rainy.",
        continuous: false,
      },
      {
        name: "snowy",
        icon: "snowflake",
        label: "Snowy",
        description: "Snowy.",
        continuous: false,
      },
    ],
  },
  {
    slug: "daylight",
    camel: "daylight",
    pascal: "Daylight",
    title: "Daylight",
    description: "Represents daylight across dawn, day, dusk, night states.",
    coreCategory: "weather",
    docsCategory: "Weather and time",
    transition: "rotate",
    initialState: "dawn",
    states: [
      {
        name: "dawn",
        icon: "sunrise",
        label: "Dawn",
        description: "Dawn.",
        continuous: false,
      },
      {
        name: "day",
        icon: "sun",
        label: "Daytime",
        description: "Daytime.",
        continuous: false,
      },
      {
        name: "dusk",
        icon: "sunset",
        label: "Dusk",
        description: "Dusk.",
        continuous: false,
      },
      {
        name: "night",
        icon: "moon",
        label: "Nighttime",
        description: "Nighttime.",
        continuous: false,
      },
    ],
  },
  {
    slug: "temperature",
    camel: "temperature",
    pascal: "Temperature",
    title: "Temperature",
    description: "Represents temperature across cold, mild, hot states.",
    coreCategory: "weather",
    docsCategory: "Weather and time",
    transition: "scale-fade",
    initialState: "cold",
    states: [
      {
        name: "cold",
        icon: "snowflake",
        label: "Cold",
        description: "Cold.",
        continuous: false,
      },
      {
        name: "mild",
        icon: "thermometer",
        label: "Mild temperature",
        description: "Mild temperature.",
        continuous: false,
      },
      {
        name: "hot",
        icon: "thermometer-sun",
        label: "Hot",
        description: "Hot.",
        continuous: false,
      },
    ],
  },
  {
    slug: "task",
    camel: "task",
    pascal: "Task",
    title: "Task",
    description: "Represents task across todo, active, done, skipped states.",
    coreCategory: "productivity",
    docsCategory: "Productivity",
    transition: "scale-fade",
    initialState: "todo",
    states: [
      {
        name: "todo",
        icon: "circle",
        label: "To do",
        description: "To do.",
        continuous: false,
      },
      {
        name: "active",
        icon: "circle-dot",
        label: "In progress",
        description: "In progress.",
        continuous: false,
      },
      {
        name: "done",
        icon: "circle-check",
        label: "Done",
        description: "Done.",
        continuous: false,
      },
      {
        name: "skipped",
        icon: "circle-slash",
        label: "Skipped",
        description: "Skipped.",
        continuous: false,
      },
    ],
  },
  {
    slug: "priority",
    camel: "priority",
    pascal: "Priority",
    title: "Priority",
    description: "Represents priority across low, normal, high states.",
    coreCategory: "productivity",
    docsCategory: "Productivity",
    transition: "slide",
    initialState: "low",
    states: [
      {
        name: "low",
        icon: "arrow-down",
        label: "Low priority",
        description: "Low priority.",
        continuous: false,
      },
      {
        name: "normal",
        icon: "minus",
        label: "Normal priority",
        description: "Normal priority.",
        continuous: false,
      },
      {
        name: "high",
        icon: "arrow-up",
        label: "High priority",
        description: "High priority.",
        continuous: false,
      },
    ],
  },
  {
    slug: "pin",
    camel: "pin",
    pascal: "Pin",
    title: "Pin",
    description: "Represents pin across unpinned, pinned states.",
    coreCategory: "productivity",
    docsCategory: "Productivity",
    transition: "rotate",
    initialState: "unpinned",
    states: [
      {
        name: "unpinned",
        icon: "pin-off",
        label: "Unpinned",
        description: "Unpinned.",
        continuous: false,
      },
      {
        name: "pinned",
        icon: "pin",
        label: "Pinned",
        description: "Pinned.",
        continuous: false,
      },
    ],
  },
];

const icons = [
  ...extendedIcons,
  asyncIcon(
    "upload",
    "upload",
    "Upload",
    "Upload",
    "upload",
    "loading",
    "Uploading",
    "success",
    "Upload complete",
    "Shows the current state of a file upload.",
    "async",
    "Async workflows",
    true,
  ),
  asyncIcon(
    "download",
    "download",
    "Download",
    "Download",
    "download",
    "loading",
    "Downloading",
    "success",
    "Download complete",
    "Shows the current state of a file download.",
  ),
  asyncIcon(
    "save",
    "save",
    "Save",
    "Save",
    "save",
    "saving",
    "Saving",
    "saved",
    "Saved",
    "Shows whether a change is saving, saved, or failed.",
    "async",
    "Async workflows",
    true,
  ),
  asyncIcon(
    "delete",
    "delete",
    "Delete",
    "Delete",
    "trash-2",
    "deleting",
    "Deleting",
    "deleted",
    "Deleted",
    "Shows the lifecycle of a delete action.",
  ),
  asyncIcon(
    "refresh",
    "refresh",
    "Refresh",
    "Refresh",
    "refresh-cw",
    "refreshing",
    "Refreshing",
    "complete",
    "Refresh complete",
    "Shows the progress and result of refreshing content.",
  ),
  asyncIcon(
    "sync",
    "sync",
    "Sync",
    "Sync",
    "refresh-cw",
    "syncing",
    "Syncing",
    "synced",
    "Synced",
    "Shows whether data is idle, syncing, synced, or failed.",
  ),
  asyncIcon(
    "send",
    "send",
    "Send",
    "Send",
    "send",
    "sending",
    "Sending",
    "sent",
    "Sent",
    "Shows the progress and result of sending content.",
  ),
  asyncIcon(
    "payment",
    "payment",
    "Payment",
    "Payment",
    "credit-card",
    "processing",
    "Processing payment",
    "success",
    "Payment complete",
    "Shows a payment moving through processing and completion.",
    "commerce",
    "Commerce",
  ),
  asyncIcon(
    "add-to-cart",
    "addToCart",
    "AddToCart",
    "Add to cart",
    "shopping-cart",
    "adding",
    "Adding to cart",
    "added",
    "Added to cart",
    "Shows the lifecycle of adding an item to a cart.",
    "commerce",
    "Commerce",
  ),
  asyncIcon(
    "submit",
    "submit",
    "Submit",
    "Submit",
    "send-horizontal",
    "submitting",
    "Submitting",
    "success",
    "Submission complete",
    "Shows the progress and result of a form submission.",
    "form",
    "Form states",
  ),
  asyncIcon(
    "install",
    "install",
    "Install",
    "Install",
    "package",
    "installing",
    "Installing",
    "installed",
    "Installed",
    "Shows the lifecycle of installing a package or application.",
  ),
  {
    slug: "publish",
    camel: "publish",
    pascal: "Publish",
    title: "Publish",
    description: "Shows content moving from draft to published.",
    coreCategory: "async",
    docsCategory: "Async workflows",
    transition: "scale-fade",
    initialState: "draft",
    states: [
      s("draft", "file-pen-line", "Draft", "The content is still a draft."),
      s(
        "publishing",
        "loader-circle",
        "Publishing",
        "Publication is in progress.",
        true,
      ),
      s("published", "circle-check", "Published", "The content is published."),
      s(
        "error",
        "circle-alert",
        "Publishing failed",
        "The content could not be published.",
      ),
    ],
  },
  pair(
    "play-pause",
    "playPause",
    "PlayPause",
    "Play and pause",
    "Switches between paused and playing media states.",
    "media",
    "Media controls",
    "paused",
    [
      s("paused", "play", "Play", "Media is paused and can be played."),
      s("playing", "pause", "Pause", "Media is playing and can be paused."),
    ],
  ),
  {
    slug: "playback",
    camel: "playback",
    pascal: "Playback",
    title: "Playback",
    description: "Represents idle, buffering, playing, and paused media.",
    coreCategory: "media",
    docsCategory: "Media controls",
    transition: "scale-fade",
    initialState: "idle",
    states: [
      s("idle", "play", "Play", "Media is ready to play."),
      s("buffering", "loader-circle", "Buffering", "Media is buffering.", true),
      s("playing", "pause", "Pause", "Media is currently playing."),
      s("paused", "play", "Resume", "Media is paused."),
    ],
  },
  pair(
    "volume",
    "volume",
    "Volume",
    "Volume",
    "Switches between audible and muted audio states.",
    "media",
    "Media controls",
    "audible",
    [
      s("audible", "volume-2", "Mute audio", "Audio is audible."),
      s("muted", "volume-x", "Unmute audio", "Audio is muted."),
    ],
  ),
  pair(
    "microphone",
    "microphone",
    "Microphone",
    "Microphone",
    "Switches between active and muted microphone states.",
    "media",
    "Media controls",
    "active",
    [
      s("active", "mic", "Mute microphone", "The microphone is active."),
      s("muted", "mic-off", "Unmute microphone", "The microphone is muted."),
    ],
  ),
  pair(
    "camera",
    "camera",
    "Camera",
    "Camera",
    "Switches between active and disabled camera states.",
    "media",
    "Media controls",
    "active",
    [
      s("active", "video", "Disable camera", "The camera is active."),
      s("disabled", "video-off", "Enable camera", "The camera is disabled."),
    ],
  ),
  pair(
    "fullscreen",
    "fullscreen",
    "Fullscreen",
    "Fullscreen",
    "Switches between windowed and fullscreen layouts.",
    "media",
    "Media controls",
    "windowed",
    [
      s("windowed", "maximize", "Enter fullscreen", "The view is windowed."),
      s("fullscreen", "minimize", "Exit fullscreen", "The view is fullscreen."),
    ],
  ),
  pair(
    "repeat",
    "repeat",
    "Repeat",
    "Repeat",
    "Shows whether media repeat is on or off.",
    "media",
    "Media controls",
    "off",
    [
      s("off", "repeat", "Turn repeat on", "Repeat is off."),
      s("on", "repeat-2", "Turn repeat off", "Repeat is on."),
    ],
  ),
  pair(
    "shuffle",
    "shuffle",
    "Shuffle",
    "Shuffle",
    "Shows whether shuffled playback is on or off.",
    "media",
    "Media controls",
    "off",
    [
      s("off", "list-ordered", "Turn shuffle on", "Shuffle is off."),
      s("on", "shuffle", "Turn shuffle off", "Shuffle is on."),
    ],
  ),
  pair(
    "menu",
    "menu",
    "Menu",
    "Menu",
    "Switches between closed and open navigation menus.",
    "navigation",
    "Navigation and layout",
    "closed",
    [
      s("closed", "menu", "Open menu", "The menu is closed."),
      s("open", "x", "Close menu", "The menu is open."),
    ],
  ),
  pair(
    "expand",
    "expand",
    "Expand",
    "Expand",
    "Switches between collapsed and expanded content.",
    "navigation",
    "Navigation and layout",
    "collapsed",
    [
      s("collapsed", "chevrons-up-down", "Expand", "The content is collapsed."),
      s("expanded", "chevrons-down-up", "Collapse", "The content is expanded."),
    ],
  ),
  pair(
    "sidebar",
    "sidebar",
    "Sidebar",
    "Sidebar",
    "Switches between open and closed sidebar layouts.",
    "navigation",
    "Navigation and layout",
    "open",
    [
      s("open", "panel-left-close", "Close sidebar", "The sidebar is open."),
      s("closed", "panel-left-open", "Open sidebar", "The sidebar is closed."),
    ],
  ),
  pair(
    "view",
    "view",
    "View",
    "Grid and list",
    "Switches a collection between grid and list layouts.",
    "navigation",
    "Navigation and layout",
    "grid",
    [
      s(
        "grid",
        "layout-grid",
        "Show as list",
        "The collection uses a grid layout.",
      ),
      s("list", "list", "Show as grid", "The collection uses a list layout."),
    ],
  ),
  pair(
    "chevron-vertical",
    "chevronVertical",
    "ChevronVertical",
    "Vertical chevron",
    "Switches between upward and downward directions.",
    "navigation",
    "Navigation and layout",
    "down",
    [
      s("up", "chevron-up", "Point up", "The chevron points upward."),
      s("down", "chevron-down", "Point down", "The chevron points downward."),
    ],
  ),
  pair(
    "chevron-horizontal",
    "chevronHorizontal",
    "ChevronHorizontal",
    "Horizontal chevron",
    "Switches between left and right directions.",
    "navigation",
    "Navigation and layout",
    "right",
    [
      s("left", "chevron-left", "Point left", "The chevron points left."),
      s("right", "chevron-right", "Point right", "The chevron points right."),
    ],
  ),
  pair(
    "panel",
    "panel",
    "Panel",
    "Panel",
    "Switches between restored and maximized panel sizes.",
    "navigation",
    "Navigation and layout",
    "restored",
    [
      s("restored", "maximize-2", "Maximize panel", "The panel is restored."),
      s("maximized", "minimize-2", "Restore panel", "The panel is maximized."),
    ],
  ),
  {
    slug: "copy",
    camel: "copy",
    pascal: "Copy",
    title: "Copy",
    description: "Shows idle, copied, and reset clipboard feedback.",
    coreCategory: "feedback",
    docsCategory: "Feedback and toggles",
    transition: "scale-fade",
    initialState: "idle",
    states: [
      s("idle", "copy", "Copy", "Content is ready to be copied."),
      s("copied", "check", "Copied", "Content was copied."),
      s("reset", "rotate-ccw", "Copy again", "Copy feedback has reset."),
    ],
  },
  pair(
    "like",
    "like",
    "Like",
    "Like",
    "Switches between liked and unliked feedback states.",
    "feedback",
    "Feedback and toggles",
    "unliked",
    [
      s("unliked", "heart", "Like", "The item is not liked."),
      s("liked", "heart-off", "Remove like", "The item is liked."),
    ],
  ),
  pair(
    "bookmark",
    "bookmark",
    "Bookmark",
    "Bookmark",
    "Switches between bookmarked and unbookmarked states.",
    "feedback",
    "Feedback and toggles",
    "unbookmarked",
    [
      s(
        "unbookmarked",
        "bookmark",
        "Add bookmark",
        "The item is not bookmarked.",
      ),
      s(
        "bookmarked",
        "bookmark-check",
        "Remove bookmark",
        "The item is bookmarked.",
      ),
    ],
  ),
  {
    slug: "notification",
    camel: "notification",
    pascal: "Notification",
    title: "Notification",
    description: "Shows off, enabled, and unread notification states.",
    coreCategory: "notification",
    docsCategory: "Notifications",
    transition: "scale-fade",
    initialState: "off",
    states: [
      s("off", "bell-off", "Enable notifications", "Notifications are off."),
      s("on", "bell", "Notifications on", "Notifications are enabled."),
      s(
        "unread",
        "bell-ring",
        "Unread notifications",
        "There are unread notifications.",
      ),
    ],
  },
];

const lucide = {
  archive: "Archive",
  "arrow-down": "ArrowDown",
  "arrow-up": "ArrowUp",
  bluetooth: "Bluetooth",
  "bluetooth-connected": "BluetoothConnected",
  "bluetooth-off": "BluetoothOff",
  bold: "Bold",
  cable: "Cable",
  circle: "Circle",
  "circle-check": "CircleCheck",
  "circle-dashed": "CircleDashed",
  "circle-dot": "CircleDot",
  "circle-slash": "CircleSlash",
  cloud: "Cloud",
  "cloud-rain": "CloudRain",
  contrast: "Contrast",
  eraser: "Eraser",
  "external-link": "ExternalLink",
  eye: "Eye",
  "eye-off": "EyeOff",
  "file-lock": "FileLock",
  "file-text": "FileText",
  "file-user": "FileUser",
  folder: "Folder",
  "folder-lock": "FolderLock",
  "folder-open": "FolderOpen",
  italic: "Italic",
  link: "Link",
  lock: "Lock",
  "lock-open": "LockOpen",
  minus: "Minus",
  monitor: "Monitor",
  moon: "Moon",
  "mouse-pointer-2": "MousePointer2",
  pencil: "Pencil",
  pin: "Pin",
  "pin-off": "PinOff",
  shield: "Shield",
  "shield-ban": "ShieldBan",
  "shield-check": "ShieldCheck",
  "signal-high": "SignalHigh",
  "signal-low": "SignalLow",
  "signal-zero": "SignalZero",
  snowflake: "Snowflake",
  sun: "Sun",
  "sun-dim": "SunDim",
  "sun-medium": "SunMedium",
  sunrise: "Sunrise",
  sunset: "Sunset",
  "text-align-center": "TextAlignCenter",
  "text-align-end": "TextAlignEnd",
  "text-align-justify": "TextAlignJustify",
  "text-align-start": "TextAlignStart",
  thermometer: "Thermometer",
  "thermometer-sun": "ThermometerSun",
  type: "Type",
  unlink: "Unlink",
  unplug: "Unplug",
  "user-round": "UserRound",
  "user-round-check": "UserRoundCheck",
  "user-round-x": "UserRoundX",
  "wifi-high": "WifiHigh",
  "wifi-low": "WifiLow",
  "wifi-off": "WifiOff",
  bell: "Bell",
  "bell-off": "BellOff",
  "bell-ring": "BellRing",
  bookmark: "Bookmark",
  "bookmark-check": "BookmarkCheck",
  check: "Check",
  "chevron-down": "ChevronDown",
  "chevron-left": "ChevronLeft",
  "chevron-right": "ChevronRight",
  "chevron-up": "ChevronUp",
  "chevrons-down-up": "ChevronsDownUp",
  "chevrons-up-down": "ChevronsUpDown",
  "circle-alert": "CircleAlert",
  "circle-check": "CircleCheck",
  "circle-help": "CircleHelp",
  copy: "Copy",
  "credit-card": "CreditCard",
  download: "Download",
  "file-pen-line": "FilePenLine",
  heart: "Heart",
  "heart-off": "HeartOff",
  "layout-grid": "LayoutGrid",
  list: "List",
  "list-ordered": "ListOrdered",
  "loader-circle": "LoaderCircle",
  maximize: "Maximize",
  "maximize-2": "Maximize2",
  menu: "Menu",
  mic: "Mic",
  "mic-off": "MicOff",
  minimize: "Minimize",
  "minimize-2": "Minimize2",
  package: "Package",
  "package-check": "PackageCheck",
  "panel-left-close": "PanelLeftClose",
  "panel-left-open": "PanelLeftOpen",
  pause: "Pause",
  play: "Play",
  "refresh-cw": "RefreshCw",
  repeat: "Repeat",
  "repeat-2": "Repeat2",
  "rotate-ccw": "RotateCcw",
  save: "Save",
  send: "Send",
  "send-horizontal": "SendHorizontal",
  "shopping-cart": "ShoppingCart",
  shuffle: "Shuffle",
  "trash-2": "Trash2",
  upload: "Upload",
  video: "Video",
  "video-off": "VideoOff",
  "volume-2": "Volume2",
  "volume-x": "VolumeX",
  x: "X",
};
const q = JSON.stringify;

const coreFile = (
  icon,
) => `import { defineStateIcon } from "../define-state-icon";

export const ${icon.camel}StateIcon = defineStateIcon({
  id: ${q(icon.slug)},
  title: ${q(icon.title)},
  description: ${q(icon.description)},
  category: ${q(icon.coreCategory)},
  states: {
${icon.states.map((x) => `    ${q(x.name)}: { icon: ${q(x.icon)}, label: ${q(x.label)}, description: ${q(x.description)}${x.continuous ? ", continuous: true" : ""} },`).join("\n")}
  },
  initialState: ${q(icon.initialState)},
  transition: ${q(icon.transition)},
  tags: ${q([...new Set([icon.slug, ...icon.slug.split("-"), ...icon.states.map((x) => x.name)])])},
  source: { library: "lucide", license: "ISC", url: "https://lucide.dev", icons: ${q([...new Set(icon.states.map((x) => x.icon))])} },
});

export type ${icon.pascal}State = keyof typeof ${icon.camel}StateIcon.states;
`;

const reactFile = (icon) => `"use client";

import { ${icon.camel}StateIcon } from "@stateglyph/core";
import { StateIcon, type StateIconProps } from "../components/state-icon";

export type ${icon.pascal}StateIconProps = Omit<StateIconProps<typeof ${icon.camel}StateIcon.states>, "definition">;
export function ${icon.pascal}StateIcon(props: ${icon.pascal}StateIconProps) {
  return <StateIcon definition={${icon.camel}StateIcon} {...props} />;
}
`;

const coreCatalog = `${icons.map((x) => `import { ${x.camel}StateIcon } from "./icons/${x.slug}";`).join("\n")}

export const stateIconCatalog = [
${icons.map((x) => `  ${x.camel}StateIcon,`).join("\n")}
] as const;
`;

const coreIndex = `export { defineStateIcon } from "./define-state-icon";
export { stateIconCatalog } from "./catalog";
${icons.map((x) => `export { ${x.camel}StateIcon } from "./icons/${x.slug}";`).join("\n")}
${icons.map((x) => `export type { ${x.pascal}State } from "./icons/${x.slug}";`).join("\n")}
export type { StateIconCategory, StateIconDefinition, StateIconLibrary, StateIconSource, StateIconStateDefinition, StateIconStates, StateIconTransition } from "./types";
`;

const reactIndex = `export { StateIcon, type StateIconProps } from "./components/state-icon";
${icons.map((x) => `export { ${x.pascal}StateIcon, type ${x.pascal}StateIconProps } from "./icons/${x.slug}-state-icon";`).join("\n")}
`;

const glyphNames = new Set(
  icons.flatMap((icon) => icon.states.map((state) => state.icon)),
);
for (const glyph of glyphNames) {
  if (!lucide[glyph]) throw new Error(`Missing Lucide mapping: ${glyph}`);
}
if (new Set(icons.map((icon) => icon.slug)).size !== icons.length) {
  throw new Error("Icon IDs must be unique.");
}

const usedGlyphs = [
  ...new Set(icons.flatMap((x) => x.states.map((y) => y.icon))),
].sort();
const lucideMap = `import {
${[...new Set(usedGlyphs.map((x) => lucide[x]))]
  .sort()
  .map((x) => `  ${x},`)
  .join("\n")}
  type LucideIcon,
} from "lucide-react";
export const lucideIconMap = {
${usedGlyphs.map((x) => `  ${q(x)}: ${lucide[x]},`).join("\n")}
} satisfies Record<string, LucideIcon>;
export type LucideIconName = keyof typeof lucideIconMap;
`;

const docsRecords = icons
  .map(
    (x) => `  {
    slug: ${q(x.slug)}, name: ${x.camel}StateIcon.title, componentName: "${x.pascal}StateIcon", category: ${q(x.docsCategory)},
    source: "Lucide", license: ${x.camel}StateIcon.source.license, description: ${x.camel}StateIcon.description,
    keywords: ${x.camel}StateIcon.tags, states: toStateRecords(${x.camel}StateIcon),
    usage: ${q(`import { ${x.pascal}StateIcon } from "@stateglyph/react";\n\n<${x.pascal}StateIcon state="${x.initialState}" decorative />`)},
    render: ({ state, size, className }: RenderIconOptions) => <${x.pascal}StateIcon state={state as ComponentProps<typeof ${x.pascal}StateIcon>["state"]} size={size} strokeWidth={1.65} decorative className={className} />,
  },`,
  )
  .join("\n");

const docsRegistry = `import type { ComponentProps, ReactNode } from "react";
import {
  ${icons.map((x) => `  ${x.camel}StateIcon,`).join("\n")}
  type StateIconDefinition,
  type StateIconStates,
} from "@stateglyph/core";
import {
${icons.map((x) => `  ${x.pascal}StateIcon,`).join("\n")}
} from "@stateglyph/react";

export type IconStateRecord = { name: string; label: string; description: string; continuous: boolean };
type RenderIconOptions = { state: string; size: number; className?: string };
export type IconRecord = { slug: string; name: string; componentName: string; category: string; source: string; license: string; description: string; keywords: readonly string[]; states: readonly IconStateRecord[]; usage: string; render: (options: RenderIconOptions) => ReactNode };
function toStateRecords<States extends StateIconStates>(definition: StateIconDefinition<States>): IconStateRecord[] {
  return Object.entries(definition.states).map(([name, value]) => ({ name, label: value.label, description: value.description ?? \`Shows the \${name} state.\`, continuous: value.continuous ?? false }));
}
export const categoryDescriptions = {
  "Connectivity": "Wireless, Bluetooth, wired connections, and signal strength.",
  "Security and privacy": "Access, visibility, protection, and identity states.",
  "Appearance": "Themes, brightness, and contrast preferences.",
  "Editing tools": "Selection tools, text formatting, and alignment.",
  "Files and folders": "Folders, sharing, archives, and links.",
  "Weather and time": "Weather conditions, daylight, and temperature.",
  "Productivity": "Task progress, priority, and pinned items.",
  "Async workflows": "Uploads, saves, payments, submissions, and other task lifecycles.",
  "Form states": "Submission and validation states for forms and fields.",
  Commerce: "Cart, checkout, and payment workflows.",
  Notifications: "Notification preferences and unread activity.",
  "Media controls": "Playback, audio, camera, and viewing states.",
  "Navigation and layout": "Menus, panels, views, and directional controls.",
  "Feedback and toggles": "Temporary confirmation and saved preference states.",
} as const;
const iconRecords = [
${docsRecords}
] as const satisfies readonly IconRecord[];
// Curated for common interface controls; not a usage analytics ranking.
const iconPriority: readonly string[] = [
  "menu", "play-pause", "copy", "like", "bookmark", "theme", "notification",
  "volume", "visibility", "lock", "upload", "download", "save", "wifi",
  "chevron-vertical", "chevron-horizontal",
];
const categoryPriority = [
  "Navigation and layout", "Media controls", "Feedback and toggles", "Connectivity",
  "Notifications", "Async workflows", "Security and privacy", "Productivity",
  "Commerce", "Form states", "Files and folders", "Appearance", "Editing tools",
  "Weather and time",
] as const;
function priority(slug: string) {
  const index = iconPriority.indexOf(slug);
  return index === -1 ? iconPriority.length : index;
}
export const iconCatalog = [...iconRecords].sort((a, b) =>
  priority(a.slug) - priority(b.slug) ||
  categoryPriority.indexOf(a.category) - categoryPriority.indexOf(b.category)
);
export const iconCategories = categoryPriority.filter((category) =>
  iconCatalog.some((icon) => icon.category === category)
);
export function getIconBySlug(slug: string) { return iconCatalog.find((icon) => icon.slug === slug); }
`;

await mkdir(path.join(root, "packages/core/src/icons"), { recursive: true });
await mkdir(path.join(root, "packages/react/src/icons"), { recursive: true });
for (const icon of icons) {
  await writeFile(
    path.join(root, `packages/core/src/icons/${icon.slug}.ts`),
    coreFile(icon),
  );
  await writeFile(
    path.join(root, `packages/react/src/icons/${icon.slug}-state-icon.tsx`),
    reactFile(icon),
  );
}
await writeFile(path.join(root, "packages/core/src/index.ts"), coreIndex);
await writeFile(path.join(root, "packages/core/src/catalog.ts"), coreCatalog);
await writeFile(path.join(root, "packages/react/src/index.ts"), reactIndex);
await writeFile(
  path.join(root, "packages/react/src/lucide/icons-map.ts"),
  lucideMap,
);
await writeFile(
  path.join(root, "apps/docs/src/data/icon-catalog.tsx"),
  docsRegistry,
);
const reactPackagePath = path.join(root, "packages/react/package.json");
const reactPackage = JSON.parse(await readFile(reactPackagePath, "utf8"));
reactPackage.exports = {
  ".": reactPackage.exports["."],
  ...Object.fromEntries(
    [...icons]
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .map((icon) => [
        `./${icon.slug}`,
        {
          types: `./dist/icons/${icon.slug}-state-icon.d.ts`,
          import: `./dist/icons/${icon.slug}-state-icon.js`,
        },
      ]),
  ),
};
await writeFile(reactPackagePath, `${JSON.stringify(reactPackage, null, 2)}\n`);
const animationSource = (
  await readFile(
    path.join(root, "packages/react/src/components/animated-icon.tsx"),
    "utf8",
  )
)
  .replace("export type AnimatedIconProps", "type AnimatedIconProps")
  .replace("export function AnimatedIcon", "function AnimatedIcon");
await writeFile(
  path.join(root, "packages/cli/src/animation-source.ts"),
  `// Generated from the React animation renderer by npm run generate.\nexport const animationSource = ${JSON.stringify(animationSource)};\n`,
);
console.log(`Generated ${icons.length} StateGlyph.`);
