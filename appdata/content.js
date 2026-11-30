// How often to check whether the map has appeared, in milliseconds
const checkInterval = 300;
// Short pause after the map appears, so that bergfex can finish setting it up
const delayAfterMapAppears = 500;

// Function to deselect all active map layers (themes)
function clickMapLayerSelected() {
  // Every active layer has the "map-layer-selected" class, so no fixed list is needed
  const selectedLayers = document.querySelectorAll("#siteMap .map-layer.map-layer-selected");

  selectedLayers.forEach(element => {
    element.click(); // Clicking an active layer switches it off
    console.log(`Deselected map layer: ${element.id}`);
  });
}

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
      clickMapLayerSelected();
      collapseThemeList();
      enterFullscreen();

      // Optionally, you can still hide the fullscreen-content-container if needed
      hideElement(".fullscreen-content-container");
    }, delayAfterMapAppears);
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
