// How often to check whether the map has appeared, in milliseconds
const checkInterval = 300;
// Short pause after the map appears, so that bergfex can finish setting it up
const delayAfterMapAppears = 500;

// Name under which the selected themes are saved in the browser (localStorage)
const storageKey = "bergfexOnlyMap.layers";

// Read the saved themes. Without saved data, no theme is selected.
function loadLayers() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.log("bergfex OnlyMap: could not read the saved themes.", error);
    return [];
  }
}

// Save the themes which are selected right now
function saveLayers() {
  const selected = document.querySelectorAll("#siteMap .map-layer.map-layer-selected");
  try {
    localStorage.setItem(storageKey, JSON.stringify(Array.from(selected, element => element.id)));
  } catch (error) {
    console.log("bergfex OnlyMap: could not save the themes.", error);
  }
}

// Switch every theme on or off, so that it matches the saved state
function restoreLayers() {
  const saved = loadLayers();

  document.querySelectorAll("#siteMap .map-layer").forEach(element => {
    if (element.classList.contains("map-layer-selected") !== saved.includes(element.id)) {
      element.click();
    }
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

// The map counts as visible when it is shown and its theme list exists
function isMapVisible() {
  const map = document.querySelector("#siteMap");
  return Boolean(map && map.getClientRects().length > 0 && map.querySelector(".map-layer"));
}

// Tidy up the map once each time it appears (click on the map icon or page reload)
let mapWasVisible = false;

setInterval(() => {
  const mapIsVisible = isMapVisible();

  if (mapIsVisible && !mapWasVisible) {
    setTimeout(() => {
      restoreLayers();
      layersRestored = true;
      collapseThemeList();
      enterFullscreen();

      // Optionally, you can still hide the fullscreen-content-container if needed
      hideElement(".fullscreen-content-container");
    }, delayAfterMapAppears);
  }

  if (!mapIsVisible) {
    layersRestored = false;
  }

  mapWasVisible = mapIsVisible;
}, checkInterval);

// Function to hide elements with the specified selector
function hideElement(selector) {
  const element = document.querySelector(selector);
  if (element) {
    element.style.display = 'none';
  }
}
