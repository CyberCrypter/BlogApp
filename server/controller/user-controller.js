import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken";
import dotenv from 'dotenv';

import User from '../model/user.js';
import Token from '../model/token.js';

dotenv.config();


export const signupUser = async (req,res) => {
    try {
        // const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, 10);

        // build user matching schema { name, email, password }
        const user = { name: req.body.name, email: req.body.email, password: hashedPassword };
        const newUser = new User(user);
        await newUser.save();
        return res.status(201).json({ msg: "signup successful", userId: newUser._id });
    } catch (error) {
        console.error('signupUser error:', error);
        return res.status(500).json({ msg: "Error while signing up the user", error: error.message });
    }

}

export const loginUser = async (req,res) => {
    try {
        // lookup by email (client sends email)
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            return res.status(400).json({ msg: "Email does not exist" });
        }

        const match = await bcrypt.compare(req.body.password, user.password);
        if (!match) {
            return res.status(400).json({ msg: "Password does not match" });
        }

        const accessToken = jwt.sign(user.toJSON(), process.env.ACCESS_SECRET_KEY, { expiresIn: '15m' });
        const refreshToken = jwt.sign(user.toJSON(), process.env.REFRESH_SECRET_KEY);

        const newToken = new Token({ token: refreshToken });
        await newToken.save();

        return res.status(200).json({ accessToken, refreshToken, name: user.name, email: user.email });
    } catch (error) {
        console.error('loginUser error:', error);
        return res.status(500).json({ msg: "Error while logging in user", error: error.message });
    }
}