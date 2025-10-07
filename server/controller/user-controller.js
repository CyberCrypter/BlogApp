import bcrypt from 'bcrypt';


import User from '../model/user.js'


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