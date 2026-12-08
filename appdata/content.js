// How often to check whether the map has appeared, in milliseconds
const checkInterval = 300;
// Short pause after the map appears, so that bergfex can finish setting it up
const delayAfterMapAppears = 500;

// Name under which the selected themes are saved in the storage of the extension.
// This storage is shared by all bergfex domains.
const storageKey = "selectedLayers";

// Save the themes which are selected right now
function saveLayers() {
  const selected = document.querySelectorAll("#siteMap .map-layer.map-layer-selected");
  chrome.storage.local.set({ [storageKey]: Array.from(selected, element => element.id) });
}

// Switch every theme on or off, so that it matches the saved state.
// Without saved data, no theme is selected.
function restoreLayers(whenDone) {
  chrome.storage.local.get(storageKey, result => {
    const saved = Array.isArray(result[storageKey]) ? result[storageKey] : [];

    document.querySelectorAll("#siteMap .map-layer").forEach(element => {
      if (element.classList.contains("map-layer-selected") !== saved.includes(element.id)) {
        element.click();
      }
    });

    whenDone();
  });
}

// Saving is only allowed after the saved themes have been restored
let layersRestored = false;

// Save after every click of the user on a theme (clicks made by this script are ignored)
document.addEventListener("click", event => {
  if (event.isTrusted && layersRestored && event.target.closest("#siteMap .map-layer")) {
    // Short pause, so that bergfex can update the theme first
    setTimeout(saveLayers, 200);
  }
}, true);

// Function to close the theme list, but only if it is open
function collapseThemeList() {
  const header = document.querySelector("#siteMap .box-header");
  if (header && header.parentElement.classList.contains("expanded")) {
    header.click();
    console.log("Closed the theme list.");
  }
}

// Function to switch to fullscreen, but only if the map is not in fullscreen yet
function enterFullscreen() {
  const map = document.querySelector("#siteMap");
  const button = document.querySelector("#siteMap .analytics-map-action-fullscreen");
  if (!button) {
    console.log("bergfex OnlyMap: fullscreen button not found.");
  } else if (!map.classList.contains("leaflet-pseudo-fullscreen")) {
    button.click();
    console.log("Switched to fullscreen.");
  }
}

// Function to fold in the side panel of bergfex next to the full screen map.
// bergfex unfolds it again by itself when the user clicks on a dot of the map,
// so the details appear there with one click.
function collapseSidePanel() {
  const panel = document.querySelector(".fullscreen-content-container");
  const toggle = document.querySelector(".fullscreen-content-toggle");
  if (panel && toggle && panel.getBoundingClientRect().width > 0) {
    toggle.click();
    console.log("Folded in the side panel.");
  }
}

// The map counts as visible when it is shown and its theme list exists
function isMapVisible() {
  const map = document.querySelector("#siteMap");
  return Boolean(map && map.getClientRects().length > 0 && map.querySelector(".map-layer"));
}

// Time of the last click of the user on the map icon, in milliseconds
let lastMapIconClick = 0;

// How long after a click on the map icon the map still counts as opened by the user
const mapIconClickWindow = 5000;

document.addEventListener("click", event => {
  if (event.isTrusted && event.target.closest(".icon-map")) {
    lastMapIconClick = Date.now();
  }
}, true);

// The page counts as "reloaded" only when the user pressed F5 or the reload button.
// A page which was loaded by a click (for example on a dot of the map on another
// bergfex website) is not a reload, so no fullscreen is forced there.
const navigationEntry = performance.getEntriesByType("navigation")[0];
const pageWasReloaded = Boolean(navigationEntry && navigationEntry.type === "reload");

// True until the map has appeared for the first time after the page was reloaded
let firstAppearance = pageWasReloaded;

// Tidy up the map once each time it appears (click on the map icon or page reload)
let mapWasVisible = false;

setInterval(() => {
  const mapIsVisible = isMapVisible();

  if (mapIsVisible && !mapWasVisible) {
    // Full screen only when the user opened the map or the page was reloaded
    const openedByUser = firstAppearance || Date.now() - lastMapIconClick < mapIconClickWindow;
    firstAppearance = false;

    setTimeout(() => {
      restoreLayers(() => {
        layersRestored = true;
        collapseThemeList();

        if (openedByUser) {
          enterFullscreen();
          // Short pause, so that bergfex can build the side panel first
          setTimeout(collapseSidePanel, delayAfterMapAppears);
        }
      });
    }, delayAfterMapAppears);
  }

  if (!mapIsVisible) {
    layersRestored = false;
  }

  mapWasVisible = mapIsVisible;
}, checkInterval);
