
require("dotenv").config();

const mongoose = require("mongoose");
const Listing = require("./models/listing.js");

async function backfillCoordinates() {
    try {
        await mongoose.connect(
            process.env.ATLASDB_URL ||
            "mongodb://127.0.0.1:27017/wanderlust"
        );

        console.log("Connected to MongoDB!");

        const listings = await Listing.find({
            geometry: { $exists: false }
        });

        console.log(`Found ${listings.length} listings.`);

        for (const listing of listings) {
            try {
                const query = encodeURIComponent(
                    `${listing.location}, ${listing.country}`
                );

                const url = `https://api.maptiler.com/geocoding/${query}.json?key=${process.env.MAPTILER_API_KEY}`;

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`API error: ${response.status}`);
                }

                const data = await response.json();

                if (!data.features?.length) {
                    console.log(`Location not found: ${listing.title}`);
                    continue;
                }

                const [longitude, latitude] = data.features[0].center;

                listing.geometry = {
                    type: "Point",
                    coordinates: [longitude, latitude]
                };

                await listing.save();

                console.log(`Updated: ${listing.title}`);
            } catch (error) {
                console.log(`Failed: ${listing.title} - ${error.message}`);
            }
        }

        console.log("Backfill completed!");

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
}

backfillCoordinates();
