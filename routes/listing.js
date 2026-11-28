
const express = require("express");
const router = express.Router({ mergeParams: true });

// Utilities and middleware
const wrapAsync = require("../utils/wrapAsync.js");

const {
    isLoggedIn,
    isOwner,
    validateListing
} = require("../middleware.js");

// Controller
const listingController = require("../controllers/listing.js");

// Image upload
const multer = require("multer");
const { storage } = require("../cloudConfig.js");

const upload = multer({ storage });


// ========================================
// ALL LISTINGS + CREATE LISTING
// ========================================

router
    .route("/")
    .get(
        wrapAsync(listingController.index)
    )
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.createListing)
    );


// ========================================
// NEW LISTING
// ========================================

router.get(
    "/new",
    isLoggedIn,
    listingController.renderNewForm
);


// ========================================
// CATEGORY FILTER + SEARCH
// Keep these BEFORE /:id
// ========================================

// Filter listings by category icons
router.get(
    "/filter/:id",
    wrapAsync(listingController.filter)
);

// Search listings using navbar search
router.get(
    "/search",
    wrapAsync(listingController.search)
);


// ========================================
// SHOW + UPDATE + DELETE LISTING
// ========================================

router
    .route("/:id")
    .get(
        wrapAsync(listingController.showListing)
    )
    .put(
        isLoggedIn,
        isOwner,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.updateListing)
    )
    .delete(
        isLoggedIn,
        isOwner,
        wrapAsync(listingController.destroyListing)
    );


// ========================================
// EDIT LISTING
// ========================================

router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.renderEditForm)
);


// ========================================
// RESERVE LISTING
// ========================================

router.get(
    "/:id/reservelisting",
    isLoggedIn,
    wrapAsync(listingController.reserveListing)
);


module.exports = router;
