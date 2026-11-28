
document.addEventListener("DOMContentLoaded", () => {
    const mapContainer = document.getElementById("map");

    if (!mapContainer || typeof maplibregl === "undefined") {
        console.error("Map container or MapLibre missing!");
        return;
    }

    if (!listing?.geometry?.coordinates) {
        console.error("Listing coordinates missing!");
        return;
    }

    const coordinates = listing.geometry.coordinates;

    const map = new maplibregl.Map({
        container: "map",
        style: `https://api.maptiler.com/maps/streets-v4/style.json?key=${mapToken}`,
        center: coordinates,
        zoom: 12
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    map.on("load", () => {
        const popupContent = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = listing.title || "Listing";

        const location = document.createElement("p");
        location.textContent =
            `${listing.location || ""}, ${listing.country || ""}`;

        popupContent.appendChild(title);
        popupContent.appendChild(location);

        new maplibregl.Marker({ color: "red" })
            .setLngLat(coordinates)
            .setPopup(
                new maplibregl.Popup({ offset: 25 })
                    .setDOMContent(popupContent)
            )
            .addTo(map);

        map.resize();

        console.log("Map popup ready!");
    });

    map.on("error", (event) => {
        console.error("Map error:", event.error);
    });
});
