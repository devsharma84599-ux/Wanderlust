
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const ExpressError = require("./utils/ExpressError.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const session = require("express-session");
const MongoStore = require("connect-mongo").MongoStore;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

// Database and Session Secrets
const dburl = process.env.ATLASDB_URL;
const mysupersecretcode = process.env.SECRET;

// Check environment variables before creating MongoStore
if (!dburl) {
    throw new Error("ATLASDB_URL is missing from .env");
}

if (!mysupersecretcode) {
    throw new Error("SECRET is missing from .env");
}

// MongoDB Session Store
const store = MongoStore.create({
    mongoUrl: dburl,
    crypto: {
        secret: mysupersecretcode
    },
    touchAfter: 24 * 3600
});

store.on("error", (err) => {
    console.log("SESSION STORE ERROR", err);
});

// Session Configuration
const sessionOptions = {
    store,
    secret: mysupersecretcode,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
};

// Middleware
app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash Messages and Current User
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// Demo User Route
app.get("/demouser", async (req, res, next) => {
    try {
        const fakeuser = new User({
            email: "student3@gmail.com",
            username: "delta3-student"
        });

        await User.register(fakeuser, "helloworld");

        res.send("User registered successfully!");
    } catch (err) {
        next(err);
    }
});

// View Engine Configuration
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

app.engine("ejs", ejsMate);

app.use(express.static(path.join(__dirname, "public")));

// Home Route
app.get("/", (req, res) => {
    res.redirect("/listings");
});

// Application Routes
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// 404 Error Handler
app.all("/{*splat}", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// Global Error Handler
app.use((err, req, res, next) => {
    const {
        statusCode = 500,
        message = "Something went wrong"
    } = err;

    res.status(statusCode).render("listings/error.ejs", {
        message
    });
});

// MongoDB Connection and Server Startup
async function main() {
    try {
        await mongoose.connect(dburl);

        console.log("MongoDB connected successfully");

        app.listen(8080, () => {
            console.log("Server is working on port 8080");
        });

    } catch (err) {
        console.error("MongoDB connection failed:", err);
        process.exit(1);
    }
}

main();
