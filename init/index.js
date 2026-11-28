
require("dotenv").config({ path: "../.env" });

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const dbUrl = process.env.ATLASDB_URL;

main()
  .then(() => {
    console.log("Connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  if (!dbUrl) {
    throw new Error("ATLASDB_URL is missing from .env file");
  }

  await mongoose.connect(dbUrl);
}

const initDB = async () => {
  await Listing.deleteMany({});

  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: "65f498de938bbbafdcf350b8",
  }));

  await Listing.insertMany(initData.data);

  console.log("Data was initialized");
};

// initDB();
