
const Listing = require("../models/listing.js");


// HELPER: VALIDATE COORDINATES
const getCoordinates = (longitude, latitude) => {
    const lng = Number(longitude);
    const lat = Number(latitude);

    if (
        !Number.isFinite(lng) ||
        !Number.isFinite(lat) ||
        lng < -180 ||
        lng > 180 ||
        lat < -90 ||
        lat > 90
    ) {
        return null;
    }

    return [lng, lat];
};


// INDEX
module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};


// RENDER NEW FORM
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};


// SHOW LISTING
module.exports.showListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author"
            }
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
};


// CREATE LISTING
module.exports.createListing = async (req, res) => {
    const listingData = req.body.listing;

    if (!listingData) {
        req.flash("error", "Please provide listing details.");
        return res.redirect("/listings/new");
    }

    const coordinates = getCoordinates(
        listingData.longitude,
        listingData.latitude
    );

    if (!coordinates) {
        req.flash("error", "Please provide valid location coordinates.");
        return res.redirect("/listings/new");
    }

    delete listingData.longitude;
    delete listingData.latitude;

    const newListing = new Listing(listingData);

    newListing.owner = req.user._id;

    newListing.geometry = {
        type: "Point",
        coordinates
    };

    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    await newListing.save();

    req.flash("success", "New listing created successfully!");
    res.redirect("/listings");
};


// RENDER EDIT FORM
module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/edit.ejs", { listing });
};


// UPDATE LISTING
module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    const listingData = req.body.listing;

    if (!listingData) {
        req.flash("error", "Please provide listing details.");
        return res.redirect(`/listings/${id}/edit`);
    }

    const coordinates = getCoordinates(
        listingData.longitude,
        listingData.latitude
    );

    if (!coordinates) {
        req.flash("error", "Please provide valid location coordinates.");
        return res.redirect(`/listings/${id}/edit`);
    }

    delete listingData.longitude;
    delete listingData.latitude;

    const listing = await Listing.findByIdAndUpdate(
        id,
        {
            ...listingData,
            geometry: {
                type: "Point",
                coordinates
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };

        await listing.save();
    }

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
};


// DELETE LISTING
module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findByIdAndDelete(id);

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    req.flash("success", "Listing deleted successfully!");
    res.redirect("/listings");
};


// FILTER LISTINGS BY CATEGORY
module.exports.filter = async (req, res) => {
    try {
        const category = req.params.id;

        console.log("CATEGORY RECEIVED:", category);

        const allListings = await Listing.find({
            category: category
        });

        console.log("LISTINGS FOUND:", allListings.length);

        if (allListings.length === 0) {
            req.flash("error", `No listings found in ${category}!`);
            return res.redirect("/listings");
        }

        res.render("listings/index.ejs", { allListings });

    } catch (error) {
        console.log("FILTER ERROR:", error);
        req.flash("error", "Something went wrong while filtering listings.");
        return res.redirect("/listings");
    }
};


// SEARCH LISTINGS
module.exports.search = async (req, res) => {
    const input = req.query.q?.trim().replace(/\s+/g, " ");
    const type = req.query.type || "any";

    if (!input) {
        req.flash("error", "Please enter something to search.");
        return res.redirect("/listings");
    }

    // Escape special regex characters
    const escapedInput = input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(escapedInput, "i");

    let allListings = [];

    switch (type) {

        case "title":
            allListings = await Listing.find({
                title: searchRegex
            });
            break;

        case "location":
            allListings = await Listing.find({
                location: searchRegex
            });
            break;

        case "country":
            allListings = await Listing.find({
                country: searchRegex
            });
            break;

        case "category":
            allListings = await Listing.find({
                category: searchRegex
            });
            break;

        case "price": {
            const maxPrice = Number(input);

            if (!Number.isFinite(maxPrice) || maxPrice < 0) {
                req.flash("error", "Please enter a valid maximum price.");
                return res.redirect("/listings");
            }

            allListings = await Listing.find({
                price: { $lte: maxPrice }
            }).sort({ price: 1 });

            break;
        }

        case "any":
        default:
            allListings = await Listing.find({
                $or: [
                    { title: searchRegex },
                    { location: searchRegex },
                    { country: searchRegex },
                    { category: searchRegex }
                ]
            });
            break;
    }

    if (allListings.length > 0) {
        req.flash(
            "success",
            `Found ${allListings.length} listing(s) matching "${input}"!`
        );

        return res.render("listings/index.ejs", { allListings });
    }

    req.flash("error", `No listings found for "${input}".`);
    res.redirect("/listings");
};


// RESERVE LISTING
module.exports.reserveListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/reserve.ejs", { listing });
};
