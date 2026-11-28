const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");

const { reviewSchema } = require("../schema.js");

const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isReviewAuthor } = require("../middleware.js");

// Review Validation Middleware
const validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);

  if (error) {
    let errMsg = error.details
      .map((el) => el.message)
      .join(",");

    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

// POST Review
router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(async (req, res) => {
    const listing = await Listing.findById(req.params.id);

    const newReview = new Review(req.body.review);
    newReview.author = req.user._id;

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    console.log("new review saved");
     req.flash("success","New listing updated!")

    res.redirect(`/listings/${listing._id}`);
  })
);

// DELETE Review
router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync(async (req, res) => {
    const { id, reviewId } = req.params;

    await Listing.findByIdAndUpdate(id, {
      $pull: {
        reviews: reviewId,
      },
    });

    await Review.findByIdAndDelete(reviewId);
 req.flash("success","New review created!")
    res.redirect(`/listings/${id}`);
  })
);

module.exports = router;