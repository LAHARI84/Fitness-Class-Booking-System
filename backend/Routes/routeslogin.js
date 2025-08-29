// Code running by LahariReddy
const express = require("express");
const { UserModel } = require("../Models/user.model"); // Adjust path if needed
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const loginRoute = express.Router();

// LOGIN ROUTE
loginRoute.post("/", async (req, res) => {
    const { email, password } = req.body;

    try {
        // Check if user exists
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(200).json({ msg: "Wrong Credentials" });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(200).json({ msg: "Wrong Credentials" });
        }

        // Create JWT token
        const token = jwt.sign(
            { userID: user._id },
            process.env.JWT_SECRET, // Make sure you have JWT_SECRET in .env
            { expiresIn: "1h" }
        );

        res.status(200).json({
            msg: "login Successfull",
            token,
            name: user.name
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Server Error", error: err.message });
    }
});

module.exports = { loginRoute };
