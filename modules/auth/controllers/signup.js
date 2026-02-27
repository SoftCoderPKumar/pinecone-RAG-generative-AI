const User = require("../../models/user");

const exportModule = {};

exportModule.singUpGet = (req, res) => {
    let response = {
        status: true,
        msg: 'inside singup-get',
        res: ''
    }
    res.status(200).json(response);
}

exportModule.signUpPost = async (req, res) => {
    try {
        const postData = req.body;
        const user = new User(postData);
        const savedUser = await user.save();
        res.status(201).json({
            success: true,
            message: "User added Successfully !",
            savedUser,

        });
    } catch (err) {
        console.error(error);
        res.status(500).json(error);
    }
}

module.exports = exportModule;