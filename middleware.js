
const Listing = require("./models/listing");
const Review = require("./models/review");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");

// CHECK LOGIN
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in to create listing!");
        return res.redirect("/login");
    }
    next();
};

// SAVE REDIRECT URL
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

// CHECK LISTING OWNER
module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    if (!listing.owner || !listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the owner of this listing");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

// VALIDATE LISTING
module.exports.validateListing = (req, res, next) => {

    if (!req.body.listing) {
        throw new ExpressError(400, "Listing details are missing!");
    }

    const { longitude, latitude } = req.body.listing;

    // Check coordinates are provided
    if (
        longitude === undefined || longitude === "" ||
        latitude === undefined || latitude === ""
    ) {
        throw new ExpressError(400, "Please select a location on the map!");
    }

    // Convert coordinates to numbers
    const lng = Number(longitude);
    const lat = Number(latitude);

    // Check valid coordinates
    if (
        !Number.isFinite(lng) ||
        !Number.isFinite(lat) ||
        lng < -180 || lng > 180 ||
        lat < -90 || lat > 90
    ) {
        throw new ExpressError(400, "Invalid map coordinates!");
    }

    // Store converted numbers
    req.body.listing.longitude = lng;
    req.body.listing.latitude = lat;

    // Debug output
    console.log("Longitude:", lng);
    console.log("Latitude:", lat);

    // Joi validation
    const { error } = listingSchema.validate(req.body);

    if (error) {
        const errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    }

    next();
};

// VALIDATE REVIEW
module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        const errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    }

    next();
};

// CHECK REVIEW AUTHOR
module.exports.isReviewAuthor = async (req, res, next) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);

    if (!review) {
        req.flash("error", "Review not found!");
        return res.redirect(`/listings/${id}`);
    }

    if (!review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the author of this review");
        return res.redirect(`/listings/${id}`);
    }

    next();
};
