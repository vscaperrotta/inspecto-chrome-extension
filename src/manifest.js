import fs from 'fs-extra';
import path from 'path';

export async function getManifest() {
  const pkg = await fs.readJSON(path.resolve('package.json'));

  const manifest = {
    manifest_version: 3,
    name: pkg.displayName || pkg.name,
    version: pkg.version,
    description: pkg.description,
    action: {
      default_icon: { 16: "icons/icon16.png", 32: "icons/icon32.png", 48: "icons/icon48.png", 128: "icons/icon128.png" },
      default_popup: "src/popup/index.html"
    },
    icons: {
      16: "icons/icon16.png",
      32: "icons/icon32.png",
      48: "icons/icon48.png",
      128: "icons/icon128.png"
    },
    permissions: [
      "activeTab",
      "scripting",
    ],
    host_permissions: [
      "<all_urls>"
    ],
    background: {
      "service_worker": "assets/background.js"
    },
    content_scripts: [
      {
        matches: [
          "<all_urls>"
        ],
        match_origin_as_fallback: true,
        js: [
          "assets/content.js"
        ],
        css: [
          "assets/content.css"
        ]
      }
    ]
  }

  return manifest
}
