
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({

    title: {
        type: String,
        required: true,
    },

    description: String,

    image: {
        url: String,
        filename: String,
    },

    price: Number,

    location: String,

    country: String,

    // LISTING CATEGORY
    category: {
        type: String,
        enum: [
            "Rooms",
            "Iconic Cities",
            "Trending",
            "Mountains",
            "Castles",
            "Amazing Pools",
            "Camping",
            "Farm",
            "Arctic",
            "Beach",
            "Boat",
            "Ski-in-out",
            "Apartment",
            "New",
            "Woodlands",
            "Lake",
            "Cabins",
            "Countryside",
            "Bed-and-Breakfasts",
            "Campsite",
            "Historical-Homes"
        ],
        default: "Trending"
    },

    // GEOJSON
    geometry: {
        type: {
            type: String,
            enum: ["Point"],
            required: true
        },

        coordinates: {
            type: [Number],
            required: true
        }
    },

    // REVIEWS
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],

    // OWNER
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },

});


// DELETE ASSOCIATED REVIEWS WHEN LISTING IS DELETED
listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({
            _id: { $in: listing.reviews }
        });
    }
});


const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;
