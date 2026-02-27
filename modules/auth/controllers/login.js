
const exportData = {};
const User = require("../../models/user");
const jwt = require("jsonwebtoken");
const { config_jwt } = require("../../../config/config");
exportData.loginGet = (req, res) => {
    let response = {
        status: 200,
        msg: 'inside login-get',
        res: ''
    }
    res.status(200).json(response);
}

exportData.loginPost = async (req, res) => {
    try {
        const postData = req.body;
        const user = await User.findOne({ email: postData.email }).lean()

        if (user) {
            if (!user.isActive) {
                res.status(400).json({
                    success: false,
                    message: "User is not active !",
                    res: ''
                });
            }
            if (user.password !== postData.password) {
                res.status(400).json({
                    success: false,
                    message: "Password doesn't match !",
                    res: ''
                });
            }
            delete (user.password); // delete user.password

            let token = await jwt.sign({ ...user }, config_jwt.secret, { expiresIn: config_jwt.tokenLife });
            let refreshToken = await jwt.sign({ ...user }, config_jwt.refreshTokenSecret, { expiresIn: config_jwt.refreshTokenLife });
            res.status(200).json({
                success: true,
                message: "token created !",
                token,
                refreshToken
            });

        } else {
            res.status(404).json({
                success: false,
                message: "User not found !",
                res: ''
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).send(error);
    }
}

module.exports = exportData;