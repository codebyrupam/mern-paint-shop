const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "rupamghosh175@gmail.com";
    const user = await User.findOne({ email });

    if (user) {
        user.role = "admin";
        await user.save();
        console.log("Admin access granted:", email);
    } else {
        await User.create({
            name: "Admin",
            email,
            password: "Admin@123",
            role: "admin",
        });
        console.log("New admin created", email, "| password: Admin@123");
    }

    process.exit();
};

run();