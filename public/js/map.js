
document.addEventListener("DOMContentLoaded", () => {
    const mapContainer = document.getElementById("map");
    const longitudeInput = document.getElementById("longitude");
    const latitudeInput = document.getElementById("latitude");
    const locationInput = document.getElementById("location");
    const countryInput = document.getElementById("country");
    const searchInput = document.getElementById("locationInput");
    const searchButton = document.getElementById("searchLocation");
    const locationResult = document.getElementById("locationResult");

    if (!mapContainer || typeof maplibregl === "undefined") {
        console.error("Map container or MapLibre not found!");
        return;
    }

    if (typeof mapToken === "undefined" || !mapToken.trim()) {
        locationResult.textContent = "MapTiler API key is missing!";
        return;
    }

    const map = new maplibregl.Map({
        container: "map",
        style: `https://api.maptiler.com/maps/streets-v4/style.json?key=${mapToken}`,
        center: [77.2090, 28.6139],
        zoom: 5
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    let marker;

    async function selectLocation(coordinates) {
        const [longitude, latitude] = coordinates;

        longitudeInput.value = longitude;
        latitudeInput.value = latitude;

        if (marker) marker.remove();

        marker = new maplibregl.Marker({ color: "red" })
            .setLngLat(coordinates)
            .addTo(map);

        try {
            const url =
                `https://api.maptiler.com/geocoding/${longitude},${latitude}.json?key=${mapToken}`;

            const response = await fetch(url);
            if (!response.ok) throw new Error("Geocoding request failed");

            const data = await response.json();
            const feature = data.features?.[0];

            if (feature) {
                const place = feature.place_name || "";
                const context = feature.context || [];

                const country = context.find(item =>
                    item.id?.startsWith("country")
                );

                const city = context.find(item =>
                    item.id?.startsWith("place") ||
                    item.id?.startsWith("locality")
                );

                locationInput.value =
                    city?.text || feature.text || place;

                countryInput.value = country?.text || "";

                locationResult.textContent =
                    `Selected: ${place}`;
            } else {
                locationResult.textContent =
                    "Coordinates selected. Please enter location and country manually.";
            }
        } catch (error) {
            console.error("Reverse geocoding error:", error);
            locationResult.textContent =
                "Coordinates selected. Please enter location and country manually.";
        }
    }

    map.on("click", async (event) => {
        await selectLocation([
            event.lngLat.lng,
            event.lngLat.lat
        ]);
    });

    async function searchLocation() {
        const query = searchInput.value.trim();

        if (!query) {
            locationResult.textContent = "Enter a location to search.";
            return;
        }

        try {
            const url =
                `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${mapToken}`;

            const response = await fetch(url);
            if (!response.ok) throw new Error("Location search failed");

            const data = await response.json();

            if (!data.features?.length) {
                locationResult.textContent = "Location not found.";
                return;
            }

            const feature = data.features[0];
            const coordinates = feature.center;

            map.flyTo({
                center: coordinates,
                zoom: 12
            });

            await selectLocation(coordinates);

        } catch (error) {
            console.error("Location search error:", error);
            locationResult.textContent =
                "Unable to search location. Check your API key.";
        }
    }

    searchButton.addEventListener("click", searchLocation);

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            searchLocation();
        }
    });

    // Prevent submitting without coordinates
    document.querySelector("form").addEventListener("submit", (event) => {
        if (!longitudeInput.value || !latitudeInput.value) {
            event.preventDefault();
            locationResult.textContent =
                "Please search or click on the map to select a location.";
        }
    });

    map.on("error", (event) => {
        console.error("Map error:", event.error);
    });
});
